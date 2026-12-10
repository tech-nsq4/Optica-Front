import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  settingsService,
  type UpdateEntityPayload,
} from "@/admin/services/settings.service";
import { useAppStore } from "@/shared/store/useAppStore";

// ─── Queries ──────────────────────────────────────────────────────────────────

export function useEntity() {
  const { adminUser } = useAppStore();
  const subscriberId = adminUser?.subscriber?.id;

  return useQuery({
    queryKey: ["admin", "settings", "entity", subscriberId],
    queryFn: () => settingsService.getEntity(subscriberId!),
    enabled: !!subscriberId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useUpdateEntity() {
  const qc = useQueryClient();
  const { adminUser } = useAppStore();
  const subscriberId = adminUser?.subscriber?.id;

  return useMutation({
    mutationFn: (payload: UpdateEntityPayload) =>
      settingsService.updateEntity(subscriberId!, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "settings", "entity"] });
    },
  });
}
