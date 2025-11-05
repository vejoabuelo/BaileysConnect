import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export interface WhatsAppMessage {
  id: string;
  conversationId: string;
  text: string;
  timestamp: Date;
  fromMe: boolean;
  status?: "sent" | "delivered" | "read";
}

export interface WhatsAppConversation {
  id: string;
  contactName: string;
  phoneNumber: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
}

export interface ConnectionStatus {
  status: "connected" | "connecting" | "disconnected";
  phoneNumber?: string;
  qrCode?: string;
}

export const insertMessageSchema = z.object({
  conversationId: z.string(),
  text: z.string().min(1),
});

export type InsertMessage = z.infer<typeof insertMessageSchema>;
