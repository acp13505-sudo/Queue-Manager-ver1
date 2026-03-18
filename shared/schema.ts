import { pgTable, text, serial, integer, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const queues = pgTable("queues", {
  id: serial("id").primaryKey(),
  ticketNumber: varchar("ticket_number", { length: 50 }).notNull(),
  customerName: text("customer_name").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("waiting"), // 'waiting', 'called', 'serving', 'completed', 'skipped'
  registrationType: varchar("registration_type", { length: 20 }).notNull().default("onsite"), // 'onsite', 'remote'
  counterNumber: integer("counter_number").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  calledAt: timestamp("called_at"),
  completedAt: timestamp("completed_at"),
  skippedAt: timestamp("skipped_at"),
  rating: integer("rating"),
  reviewText: text("review_text"),
});

export const insertQueueSchema = createInsertSchema(queues).omit({ 
  id: true, 
  createdAt: true, 
  calledAt: true, 
  completedAt: true,
  rating: true,
  reviewText: true
});

export type InsertQueue = z.infer<typeof insertQueueSchema>;
export type SelectQueue = typeof queues.$inferSelect;
export type Queue = SelectQueue;

export type CreateQueueRequest = InsertQueue;
export type UpdateQueueRequest = Partial<Queue>;

export type QueueResponse = Queue;
export type QueuesListResponse = Queue[];