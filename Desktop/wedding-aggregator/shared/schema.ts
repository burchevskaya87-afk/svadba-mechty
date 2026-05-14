import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Vendors table
export const vendors = sqliteTable("vendors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  category: text("category").notNull(), // 'host', 'florist', 'dress', 'organizer', 'venue', 'cake'
  city: text("city").notNull(),
  description: text("description").notNull(),
  priceMin: integer("price_min").notNull(),
  priceMax: integer("price_max").notNull(),
  priceCategory: text("price_category").notNull(), // 'budget', 'mid', 'premium', 'luxury'
  rating: real("rating").notNull(),
  reviewCount: integer("review_count").notNull(),
  visitCount: integer("visit_count").notNull(), // monthly site visits
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  instagram: text("instagram"),
  imageUrl: text("image_url").notNull(),
  tags: text("tags").notNull(), // JSON array stored as text
  featured: integer("featured", { mode: "boolean" }).default(false),
});

// Search queries log
export const searches = sqliteTable("searches", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  city: text("city"),
  budget: text("budget"),
  guestCount: integer("guest_count"),
  weddingDate: text("wedding_date"),
  categories: text("categories"), // JSON array
  createdAt: text("created_at").notNull(),
});

// Chat messages
export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: text("session_id").notNull(),
  role: text("role").notNull(), // 'user' | 'assistant'
  content: text("content").notNull(),
  createdAt: text("created_at").notNull(),
});

// Insert schemas
export const insertVendorSchema = createInsertSchema(vendors).omit({ id: true });
export const insertSearchSchema = createInsertSchema(searches).omit({ id: true });
export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ id: true });

// Types
export type Vendor = typeof vendors.$inferSelect;
export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Search = typeof searches.$inferSelect;
export type InsertSearch = z.infer<typeof insertSearchSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
