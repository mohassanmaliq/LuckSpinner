import { pgTable, text, serial, timestamp, integer, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const entriesTable = pgTable("entries", {
  id: serial("id").primaryKey(),
  drawId: integer("draw_id").notNull(),
  userId: text("user_id").notNull(), // Clerk user ID
  userName: text("user_name").notNull(),
  userEmail: text("user_email").notNull(),
  entryNumber: integer("entry_number").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  // One entry per user per draw
  uniqueUserDraw: uniqueIndex("unique_user_draw").on(table.userId, table.drawId),
}));

export const insertEntrySchema = createInsertSchema(entriesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertEntry = z.infer<typeof insertEntrySchema>;
export type Entry = typeof entriesTable.$inferSelect;
