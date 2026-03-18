import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type QueueInput, type QueueUpdateInput } from "@shared/routes";

// Log zod errors for debugging
function parseWithLogging<T>(schema: any, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useQueues(options?: { refetchInterval?: number }) {
  return useQuery({
    queryKey: [api.queues.list.path],
    queryFn: async () => {
      const res = await fetch(api.queues.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch queues");
      const data = await res.json();
      return parseWithLogging(api.queues.list.responses[200], data, "queues.list");
    },
    refetchInterval: options?.refetchInterval,
  });
}

export function useQueue(id: number) {
  return useQuery({
    queryKey: [api.queues.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.queues.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch queue");
      const data = await res.json();
      return parseWithLogging(api.queues.get.responses[200], data, "queues.get");
    },
    enabled: !!id && !isNaN(id),
  });
}

export function useCreateQueue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: QueueInput & { counterNumber: number }) => {
      const validated = api.queues.create.input.parse(data);
      const res = await fetch(api.queues.create.path, {
        method: api.queues.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create queue");
      const result = await res.json();
      return parseWithLogging(api.queues.create.responses[201], result, "queues.create");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.queues.list.path] });
    },
  });
}

export function useUpdateQueue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & QueueUpdateInput) => {
      const validated = api.queues.update.input.parse(updates);
      const url = buildUrl(api.queues.update.path, { id });
      const res = await fetch(url, {
        method: api.queues.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update queue");
      const result = await res.json();
      return parseWithLogging(api.queues.update.responses[200], result, "queues.update");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.queues.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.queues.get.path, variables.id] });
    },
  });
}

export function useDeleteQueue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.queues.delete.path, { id });
      const res = await fetch(url, {
        method: api.queues.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete queue");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.queues.list.path] });
    },
  });
}
