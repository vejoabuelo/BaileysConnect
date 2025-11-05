import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  WASocket,
  proto,
} from "@whiskeysockets/baileys";
import { Boom } from "@hapi/boom";
import P from "pino";
import QRCode from "qrcode";
import { EventEmitter } from "events";
import type { WhatsAppMessage, WhatsAppConversation } from "@shared/schema";
import { storage } from "./storage";

function isJidUser(jid: string): boolean {
  return jid.endsWith("@s.whatsapp.net");
}

export class WhatsAppService extends EventEmitter {
  private sock: WASocket | null = null;
  private qrCode: string | null = null;
  private connectionStatus: "connected" | "connecting" | "disconnected" = "disconnected";
  private phoneNumber: string | null = null;
  private authState: Awaited<ReturnType<typeof useMultiFileAuthState>> | null = null;
  private isInitializing: boolean = false;

  constructor() {
    super();
  }

  async initialize() {
    if (this.isInitializing) {
      console.log("Already initializing, skipping...");
      return;
    }

    if (this.sock?.user && this.connectionStatus === "connected") {
      console.log("Already connected, skipping...");
      return;
    }

    try {
      this.sock = null;
      this.isInitializing = true;
      this.connectionStatus = "connecting";
      this.emit("status", { status: this.connectionStatus });

      const { state, saveCreds } = await useMultiFileAuthState("auth_info");
      this.authState = { state, saveCreds };

      const { version } = await fetchLatestBaileysVersion();

      this.sock = makeWASocket({
        version,
        auth: state,
        logger: P({ level: "silent" }),
        printQRInTerminal: false,
      });

      this.sock.ev.on("creds.update", saveCreds);

      this.sock.ev.on("connection.update", async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
          try {
            this.qrCode = await QRCode.toDataURL(qr);
            this.emit("qr", this.qrCode);
          } catch (err) {
            console.error("Error generating QR code:", err);
          }
        }

        if (connection === "close") {
          const shouldReconnect =
            (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;

          this.sock = null;
          this.connectionStatus = "disconnected";
          this.isInitializing = false;

          if (shouldReconnect) {
            console.log("Connection closed, reconnecting...");
            this.phoneNumber = null;
            setTimeout(async () => {
              await this.initialize();
            }, 3000);
          } else {
            this.phoneNumber = null;
            this.qrCode = null;
            this.emit("status", { status: this.connectionStatus, qrCode: null });
          }
        } else if (connection === "open") {
          this.connectionStatus = "connected";
          this.qrCode = null;
          this.isInitializing = false;
          
          if (this.sock?.user?.id) {
            this.phoneNumber = this.sock.user.id.split(":")[0];
          }
          
          this.emit("status", {
            status: this.connectionStatus,
            phoneNumber: this.phoneNumber,
          });
          
          console.log("✅ Connected to WhatsApp!");
        } else if (connection === "connecting") {
          this.connectionStatus = "connecting";
          this.emit("status", { status: this.connectionStatus });
        }
      });

      this.sock.ev.on("messages.upsert", async ({ messages, type }) => {
        if (type !== "notify") return;

        for (const msg of messages) {
          await this.handleIncomingMessage(msg);
        }
      });

    } catch (error) {
      console.error("Error initializing WhatsApp:", error);
      this.connectionStatus = "disconnected";
      this.qrCode = null;
      this.isInitializing = false;
      this.sock = null;
      this.emit("status", { 
        status: this.connectionStatus, 
        qrCode: null,
        error: String(error) 
      });
    }
  }

  private async handleIncomingMessage(msg: proto.IWebMessageInfo) {
    try {
      if (!msg.key?.remoteJid || msg.key?.fromMe) return;

      if (!isJidUser(msg.key.remoteJid)) return;

      const phoneNumber = msg.key.remoteJid.split("@")[0];
      const messageText =
        msg.message?.conversation ||
        msg.message?.extendedTextMessage?.text ||
        "";

      if (!messageText) return;

      const conversationId = msg.key.remoteJid;
      const contactName = msg.pushName || phoneNumber;

      let conversation = await storage.getConversation(conversationId);
      
      if (!conversation) {
        conversation = await storage.createOrUpdateConversation({
          id: conversationId,
          contactName,
          phoneNumber: `+${phoneNumber}`,
          lastMessage: messageText,
          lastMessageTime: new Date(),
          unreadCount: 0,
        });
      } else {
        conversation.lastMessage = messageText;
        conversation.lastMessageTime = new Date();
        await storage.createOrUpdateConversation(conversation);
      }

      const message: Omit<WhatsAppMessage, "id"> = {
        conversationId,
        text: messageText,
        timestamp: new Date(msg.messageTimestamp as number * 1000),
        fromMe: false,
      };

      const savedMessage = await storage.createMessage(message);

      this.emit("message", {
        conversation,
        message: savedMessage,
      });

    } catch (error) {
      console.error("Error handling incoming message:", error);
    }
  }

  async sendMessage(to: string, text: string): Promise<WhatsAppMessage | null> {
    try {
      if (!this.sock || this.connectionStatus !== "connected") {
        throw new Error("WhatsApp not connected");
      }

      const jid = to.includes("@") ? to : `${to}@s.whatsapp.net`;

      await this.sock.sendMessage(jid, { text });

      const message: Omit<WhatsAppMessage, "id"> = {
        conversationId: jid,
        text,
        timestamp: new Date(),
        fromMe: true,
        status: "sent",
      };

      const savedMessage = await storage.createMessage(message);

      const conversation = await storage.getConversation(jid);
      if (conversation) {
        conversation.lastMessage = text;
        conversation.lastMessageTime = new Date();
        await storage.createOrUpdateConversation(conversation);
      }

      return savedMessage;
    } catch (error) {
      console.error("Error sending message:", error);
      return null;
    }
  }

  async logout() {
    try {
      if (this.sock) {
        await this.sock.logout();
        this.sock = null;
      }
      this.connectionStatus = "disconnected";
      this.phoneNumber = null;
      this.qrCode = null;
      this.isInitializing = false;
      this.emit("status", { status: this.connectionStatus });
    } catch (error) {
      console.error("Error logging out:", error);
    }
  }

  getStatus() {
    return {
      status: this.connectionStatus,
      phoneNumber: this.phoneNumber,
      qrCode: this.qrCode,
    };
  }

  isConnected(): boolean {
    return this.connectionStatus === "connected";
  }
}

export const whatsappService = new WhatsAppService();
