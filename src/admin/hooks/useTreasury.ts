import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  treasuryService,
  type TreasurySummaryParams,
  type CreateTreasuryEntryPayload,
  type CreateProviderSettlementPayload,
  type VoidSettlementPayload,
} from "@/admin/services/treasury.service";
import { useBranchContext } from "./useBranchContext";

const BASE_KEY = ["admin", "treasury"] as const;

// ─── Treasury summary ─────────────────────────────────────────────────────────

export function useTreasurySummary(params: TreasurySummaryParams = {}) {
  const branchId = useBranchContext();

  return useQuery({
    queryKey: [...BASE_KEY, "summary", branchId, params],
    queryFn: () =>
      treasuryService.getSummary({ ...params, branch_id: branchId ?? undefined }),
    enabled: !!branchId,
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });
}

// ─── Create treasury entry ────────────────────────────────────────────────────

export function useCreateTreasuryEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTreasuryEntryPayload) =>
      treasuryService.createEntry(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Delete treasury entry ────────────────────────────────────────────────────

export function useDeleteTreasuryEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => treasuryService.deleteEntry(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Create provider settlement ───────────────────────────────────────────────

export function useCreateProviderSettlement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProviderSettlementPayload) =>
      treasuryService.createProviderSettlement(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Void provider settlement ─────────────────────────────────────────────────

export function useVoidProviderSettlement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: VoidSettlementPayload }) =>
      treasuryService.voidSettlement(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Lock period ──────────────────────────────────────────────────────────────

export function useLockPeriod() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => treasuryService.lockPeriod(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}
