import { db } from "./db";
import {
  queues,
  type Queue,
  type InsertQueue,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getQueues(): Promise<Queue[]>;
  getQueue(id: number): Promise<Queue | undefined>;
  createQueue(queue: InsertQueue): Promise<Queue>;
  updateQueue(id: number, updates: Partial<Queue>): Promise<Queue>;
  deleteQueue(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getQueues(): Promise<Queue[]> {
    return await db.select().from(queues).orderBy(desc(queues.createdAt));
  }

  async getQueue(id: number): Promise<Queue | undefined> {
    const [queue] = await db.select().from(queues).where(eq(queues.id, id));
    return queue;
  }

  async createQueue(queue: InsertQueue): Promise<Queue> {
    const [newQueue] = await db.insert(queues).values(queue).returning();
    return newQueue;
  }

  async updateQueue(id: number, updates: Partial<Queue>): Promise<Queue> {
    const [updated] = await db.update(queues)
      .set(updates)
      .where(eq(queues.id, id))
      .returning();
    return updated;
  }

  async deleteQueue(id: number): Promise<void> {
    await db.delete(queues).where(eq(queues.id, id));
  }
}

export const storage = new DatabaseStorage();