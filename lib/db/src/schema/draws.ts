import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const drawsTable = pgTable("draws", {
  id: serial("id").primaryKey(),
  hostId: text("host_id").notNull(),
  hostName: text("host_name").notNull(),
  title: text("title").notNull(),
  prizeName: text("prize_name").notNull(),
  description: text("description"),
  joinCode: text("join_code").notNull().unique(),
  animationStyle: text("animation_style").notNull().default("instant-reveal"),
  status: text("status").notNull().default("open"), // open | closed | completed
  logoUrl: text("logo_url"),
  accentColor: text("accent_color"),
  deadlineAt: timestamp("deadline_at"),
  winnerId: integer("winner_id"),
  winnerEmailSent: boolean("winner_email_sent").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDrawSchema = createInsertSchema(drawsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  winnerId: true,
  winnerEmailSent: true,
  status: true,
});

export type InsertDraw = z.infer<typeof insertDrawSchema>;
export type Draw = typeof drawsTable.$inferSelect;
