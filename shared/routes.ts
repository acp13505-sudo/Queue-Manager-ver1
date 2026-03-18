import { z } from 'zod';
import { insertQueueSchema, queues, type SelectQueue } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  queues: {
    list: {
      method: 'GET' as const,
      path: '/api/queues' as const,
      responses: {
        200: z.array(z.any() as z.ZodType<SelectQueue>),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/queues/:id' as const,
      responses: {
        200: z.any() as z.ZodType<SelectQueue>,
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/queues' as const,
      input: insertQueueSchema.extend({
        counterNumber: z.number().min(1).max(10),
      }),
      responses: {
        201: z.any() as z.ZodType<SelectQueue>,
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/queues/:id' as const,
      input: z.object({
        status: z.string().optional(),
        rating: z.number().optional(),
        reviewText: z.string().optional(),
      }),
      responses: {
        200: z.any() as z.ZodType<SelectQueue>,
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/queues/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type QueueInput = z.infer<typeof api.queues.create.input>;
export type QueueUpdateInput = z.infer<typeof api.queues.update.input>;
export type QueueResponse = z.infer<typeof api.queues.create.responses[201]>;
export type QueuesListResponse = z.infer<typeof api.queues.list.responses[200]>;