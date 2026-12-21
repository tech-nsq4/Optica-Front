import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  followupsService,
  type ListParams,
  type CloseFollowUpPayload,
} from "../services/followups.service";

const KEY = ["admin", "follow-ups"] as const;

export function useFollowUps(params?: ListParams) {
  return useQuery({
    queryKey: [...KEY, params],
    queryFn: () => followupsService.list(params),
    staleTime: 1000 * 30,
  });
}

export function useStartSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (followUpId: number) => followupsService.startSale(followUpId),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useCloseFollowUp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, payload }: { followUpId: number; payload: CloseFollowUpPayload }) =>
      followupsService.close(followUpId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
