import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useQueries } from "@tanstack/react-query";
import {
  subscribersService,
  type SubscribersParams,
} from "@/super-admin/services/subscribers.service";

// ─── Queries ──────────────────────────────────────────────────────────────────

export function useSubscribers(params?: SubscribersParams) {
  return useQuery({
    queryKey: ["super-admin", "subscribers", params],
    queryFn:  () => subscribersService.list(params),
    staleTime: 1000 * 60,
  });
}

export function useSubscriber(id: number) {
  return useQuery({
    queryKey: ["super-admin", "subscribers", id],
    queryFn:  () => subscribersService.get(id),
    enabled:  !!id,
    staleTime: 1000 * 60,
  });
}

export function useSubscriberUsage(id: number) {
  return useQuery({
    queryKey: ["super-admin", "subscribers", id, "usage"],
    queryFn:  () => subscribersService.getUsage(id),
    enabled:  !!id,
    staleTime: 1000 * 60,
  });
}

// جيب الـ usage لقايمة من المحلات بالتوازي وارجع map من id -> users.used
export function useSubscribersUsage(ids: number[]) {
  const results = useQueries({
    queries: ids.map((id) => ({
      queryKey: ["super-admin", "subscribers", id, "usage"],
      queryFn:  () => subscribersService.getUsage(id),
      enabled:  ids.length > 0,
      staleTime: 1000 * 60 * 5,
    })),
  });

  const usersMap: Record<number, number> = {};
  ids.forEach((id, i) => {
    const used = results[i]?.data?.data?.usage?.users?.used;
    if (used != null) usersMap[id] = used;
  });

  return usersMap;
}

export function useAuditLogs(
  id: number,
  params?: { per_page?: number; page?: number }
) {
  return useQuery({
    queryKey: ["super-admin", "subscribers", id, "audit-logs", params],
    queryFn:  () => subscribersService.getAuditLogs(id, params),
    enabled:  !!id,
    staleTime: 1000 * 60,
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useUpdateSubscriber() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) =>
      subscribersService.update(id, body),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ["super-admin", "subscribers", variables.id] });
      qc.invalidateQueries({ queryKey: ["super-admin", "subscribers"] });
    },
  });
}

export function useUpdateSubscriberStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      reason,
    }: {
      id: number;
      status: string;
      reason?: string;
    }) => subscribersService.updateStatus(id, { status, reason }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["super-admin", "subscribers"] });
    },
  });
}

export function useDeleteSubscriber() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => subscribersService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["super-admin", "subscribers"] });
    },
  });
}

export function useAddCredit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      amount,
      reason,
    }: {
      id: number;
      amount: number;
      reason: string;
    }) => subscribersService.addCredit(id, { amount, reason }),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: ["super-admin", "subscribers", variables.id],
      });
    },
  });
}

export function useOwnerReset() {
  return useMutation({
    mutationFn: (id: number) => subscribersService.ownerReset(id),
  });
}

export function useImpersonate() {
  return useMutation({
    mutationFn: ({ id, mode, reason }: { id: number; mode: "read" | "full"; reason?: string }) =>
      subscribersService.impersonate(id, mode, reason),
  });
}

export function useChangePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      plan_id,
      branch_count,
      effective,
    }: {
      id: number;
      plan_id: number;
      branch_count?: number;
      effective?: "now" | "next_cycle";
    }) => subscribersService.changePlan(id, { plan_id, branch_count, effective }),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({
        queryKey: ["super-admin", "subscribers", variables.id],
      });
      qc.invalidateQueries({ queryKey: ["super-admin", "subscribers"] });
    },
  });
}
