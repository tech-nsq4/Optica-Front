import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  supportService,
  type TicketsParams,
} from "@/super-admin/services/support.service";

// ─── List ─────────────────────────────────────────────────────────────────────

export function useTickets(params: TicketsParams) {
  return useQuery({
    queryKey: ["super-admin", "support", "tickets", params],
    queryFn:  () => supportService.listTickets(params),
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });
}

// ─── Ticket Detail ────────────────────────────────────────────────────────────

export function useTicket(id: number | null) {
  return useQuery({
    queryKey: ["super-admin", "support", "ticket", id],
    queryFn:  () => supportService.getTicket(id!),
    enabled:  id !== null && id > 0,
    staleTime: 1000 * 15,
    refetchInterval: 1000 * 30,
  });
}

// ─── Reply ────────────────────────────────────────────────────────────────────

export function useReplyToTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: string }) =>
      supportService.replyToTicket(id, body),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["super-admin", "support", "ticket", vars.id] });
      qc.invalidateQueries({ queryKey: ["super-admin", "support", "tickets"] });
    },
  });
}

// ─── Assign ───────────────────────────────────────────────────────────────────

export function useAssignTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, assignee_id }: { id: number; assignee_id: number }) =>
      supportService.assignTicket(id, assignee_id),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["super-admin", "support", "ticket", vars.id] });
      qc.invalidateQueries({ queryKey: ["super-admin", "support", "tickets"] });
    },
  });
}

// ─── Close ───────────────────────────────────────────────────────────────────

export function useCloseTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => supportService.closeTicket(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ["super-admin", "support", "ticket", id] });
      qc.invalidateQueries({ queryKey: ["super-admin", "support", "tickets"] });
    },
  });
}
