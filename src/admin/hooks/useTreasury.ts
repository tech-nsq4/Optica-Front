import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  treasuryService,
  type TreasurySummaryParams,
  type CreateTreasuryEntryPayload,
  type UpdateTreasuryEntryPayload,
  type CreateProviderSettlementPayload,
  type VoidSettlementPayload,
  type PeriodLockPayload,
  type CardSettlementsParams,
  type CreateCardSettlementPayload,
  type VoidCardSettlementPayload,
} from "@/admin/services/treasury.service";
import { useEffectiveBranchContext as useBranchContext } from "./useBranchContext";
import { useAppStore } from "@/shared/store/useAppStore";

const BASE_KEY = ["admin", "treasury"] as const;
const CARD_SETTLEMENTS_KEY = [...BASE_KEY, "card-settlements"] as const;

export function useCardSettlements(params: CardSettlementsParams = {}, enabled = true, branchKey = "no-session") {
  const isLoggedIn = !!useAppStore((s) => s.adminToken);
  return useQuery({
    queryKey: [...CARD_SETTLEMENTS_KEY, branchKey, params],
    queryFn: () => treasuryService.getCardSettlements(params),
    enabled: isLoggedIn && enabled,
    staleTime: 30_000,
  });
}

export function useCreateCardSettlement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCardSettlementPayload) => treasuryService.createCardSettlement(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CARD_SETTLEMENTS_KEY });
      qc.invalidateQueries({ queryKey: BASE_KEY });
      qc.invalidateQueries({ queryKey: ["admin", "journal"] });
    },
  });
}

export function useVoidCardSettlement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: VoidCardSettlementPayload }) => treasuryService.voidCardSettlement(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CARD_SETTLEMENTS_KEY });
      qc.invalidateQueries({ queryKey: BASE_KEY });
      qc.invalidateQueries({ queryKey: ["admin", "journal"] });
    },
  });
}

// ─── Treasury summary ─────────────────────────────────────────────────────────

export function useTreasurySummary(params: TreasurySummaryParams = {}) {
  const branchId   = useBranchContext();
  const isLoggedIn = !!useAppStore((s) => s.adminToken);

  return useQuery({
    queryKey: [...BASE_KEY, "summary", branchId, params],
    queryFn:  () => treasuryService.getSummary({ ...params, branch_id: branchId }),
    enabled:  isLoggedIn,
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

// ─── Update treasury entry ────────────────────────────────────────────────────

export function useUpdateTreasuryEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateTreasuryEntryPayload }) =>
      treasuryService.updateEntry(id, payload),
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
    mutationFn: (payload: PeriodLockPayload) => treasuryService.lockPeriod(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}
