import { type User, type InsertUser, type WhatsAppMessage, type WhatsAppConversation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getConversations(): Promise<WhatsAppConversation[]>;
  getConversation(id: string): Promise<WhatsAppConversation | undefined>;
  createOrUpdateConversation(conversation: WhatsAppConversation): Promise<WhatsAppConversation>;
  incrementUnreadCount(conversationId: string): Promise<void>;
  resetUnreadCount(conversationId: string): Promise<void>;
  
  getMessages(conversationId: string): Promise<WhatsAppMessage[]>;
  createMessage(message: Omit<WhatsAppMessage, "id">): Promise<WhatsAppMessage>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private conversations: Map<string, WhatsAppConversation>;
  private messages: Map<string, WhatsAppMessage[]>;

  constructor() {
    this.users = new Map();
    this.conversations = new Map();
    this.messages = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getConversations(): Promise<WhatsAppConversation[]> {
    return Array.from(this.conversations.values()).sort(
      (a, b) => b.lastMessageTime.getTime() - a.lastMessageTime.getTime()
    );
  }

  async getConversation(id: string): Promise<WhatsAppConversation | undefined> {
    return this.conversations.get(id);
  }

  async createOrUpdateConversation(conversation: WhatsAppConversation): Promise<WhatsAppConversation> {
    this.conversations.set(conversation.id, conversation);
    return conversation;
  }

  async incrementUnreadCount(conversationId: string): Promise<void> {
    const conversation = this.conversations.get(conversationId);
    if (conversation) {
      conversation.unreadCount++;
      this.conversations.set(conversationId, conversation);
    }
  }

  async resetUnreadCount(conversationId: string): Promise<void> {
    const conversation = this.conversations.get(conversationId);
    if (conversation) {
      conversation.unreadCount = 0;
      this.conversations.set(conversationId, conversation);
    }
  }

  async getMessages(conversationId: string): Promise<WhatsAppMessage[]> {
    return this.messages.get(conversationId) || [];
  }

  async createMessage(message: Omit<WhatsAppMessage, "id">): Promise<WhatsAppMessage> {
    const id = randomUUID();
    const newMessage: WhatsAppMessage = { ...message, id };
    
    const conversationMessages = this.messages.get(message.conversationId) || [];
    conversationMessages.push(newMessage);
    this.messages.set(message.conversationId, conversationMessages);
    
    return newMessage;
  }
}

export const storage = new MemStorage();
