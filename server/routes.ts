import type { Express } from "express";
import { createServer, type Server } from "http";
import { Server as SocketIOServer } from "socket.io";
import { storage } from "./storage";
import { whatsappService } from "./whatsapp";
import { insertMessageSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  const clientActiveConversations = new Map<string, string | null>();

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    const statusHandler = (status: any) => {
      socket.emit("whatsapp:status", status);
    };

    const qrHandler = (qrCode: string) => {
      socket.emit("whatsapp:qr", qrCode);
    };

    const messageHandler = (data: any) => {
      socket.emit("whatsapp:message", data);
    };

    whatsappService.on("status", statusHandler);
    whatsappService.on("qr", qrHandler);
    whatsappService.on("message", messageHandler);

    socket.emit("whatsapp:status", whatsappService.getStatus());

    socket.on("set-active-conversation", (conversationId: string | null) => {
      clientActiveConversations.set(socket.id, conversationId);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
      clientActiveConversations.delete(socket.id);
      whatsappService.off("status", statusHandler);
      whatsappService.off("qr", qrHandler);
      whatsappService.off("message", messageHandler);
    });
  });

  whatsappService.on("message", async (data: any) => {
    const conversationId = data.conversation?.id;
    if (!conversationId) return;

    const hasActiveViewer = Array.from(clientActiveConversations.values())
      .some(activeId => activeId === conversationId);

    if (!hasActiveViewer) {
      await storage.incrementUnreadCount(conversationId);
    }
  });

  app.get("/api/whatsapp/status", async (req, res) => {
    try {
      const status = whatsappService.getStatus();
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: "Failed to get WhatsApp status" });
    }
  });

  app.post("/api/whatsapp/connect", async (req, res) => {
    try {
      if (!whatsappService.isConnected()) {
        await whatsappService.initialize();
      }
      res.json({ message: "Connecting to WhatsApp..." });
    } catch (error) {
      res.status(500).json({ error: "Failed to connect to WhatsApp" });
    }
  });

  app.post("/api/whatsapp/logout", async (req, res) => {
    try {
      await whatsappService.logout();
      res.json({ message: "Logged out successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to logout" });
    }
  });

  app.get("/api/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversations();
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ error: "Failed to get conversations" });
    }
  });

  app.get("/api/conversations/:id/messages", async (req, res) => {
    try {
      const { id } = req.params;
      const messages = await storage.getMessages(id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to get messages" });
    }
  });

  app.post("/api/conversations/:id/read", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.resetUnreadCount(id);
      res.json({ message: "Conversation marked as read" });
    } catch (error) {
      res.status(500).json({ error: "Failed to mark conversation as read" });
    }
  });

  app.post("/api/messages/send", async (req, res) => {
    try {
      const validatedData = insertMessageSchema.parse(req.body);
      
      if (!whatsappService.isConnected()) {
        return res.status(400).json({ error: "WhatsApp not connected" });
      }

      const message = await whatsappService.sendMessage(
        validatedData.conversationId,
        validatedData.text
      );

      if (!message) {
        return res.status(500).json({ error: "Failed to send message" });
      }

      res.json(message);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  return httpServer;
}
