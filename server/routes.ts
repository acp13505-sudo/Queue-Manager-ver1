import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.queues.list.path, async (req, res) => {
    const queues = await storage.getQueues();
    res.json(queues);
  });

  app.get(api.queues.get.path, async (req, res) => {
    const queue = await storage.getQueue(Number(req.params.id));
    if (!queue) {
      return res.status(404).json({ message: 'Queue not found' });
    }
    res.json(queue);
  });

  app.post(api.queues.create.path, async (req, res) => {
    try {
      const input = api.queues.create.input.parse(req.body);
      const queue = await storage.createQueue(input);
      res.status(201).json(queue);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.queues.update.path, async (req, res) => {
    try {
      const input = api.queues.update.input.parse(req.body);
      const updateData: any = { ...input };
      
      if (input.status === 'called') {
        updateData.calledAt = new Date();
      } else if (input.status === 'completed') {
        updateData.completedAt = new Date();
      } else if (input.status === 'skipped') {
        updateData.skippedAt = new Date();
      }

      const queue = await storage.updateQueue(Number(req.params.id), updateData);
      if (!queue) {
         return res.status(404).json({ message: 'Queue not found' });
      }
      res.json(queue);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.queues.delete.path, async (req, res) => {
    await storage.deleteQueue(Number(req.params.id));
    res.status(204).send();
  });

  return httpServer;
}