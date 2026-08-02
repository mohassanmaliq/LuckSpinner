import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";

export const winnersTable = pgTable("winners", {
  id: serial("id").primaryKey(),
  drawId: integer("draw_id").notNull(),
  entryId: integer("entry_id").notNull(),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  userEmail: text("user_email").notNull(),
  placement: integer("placement").notNull(), // 1 = 1st place, 2 = 2nd, etc.
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Winner = typeof winnersTable.$inferSelect;
