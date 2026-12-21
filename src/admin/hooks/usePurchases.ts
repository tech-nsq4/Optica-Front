import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  purchasesService,
  type PurchasesListParams,
  type CreatePurchasePayload,
  type UpdatePurchasePayload,
  type AddPaymentPayload,
} from "@/admin/services/purchases.service";
import { useBranchContext } from "./useBranchContext";

const BASE_KEY = ["admin", "purchases"] as const;

// ─── Purchase list ────────────────────────────────────────────────────────────

export function usePurchases(params: PurchasesListParams = {}) {
  const branchId = useBranchContext();

  return useQuery({
    queryKey: [...BASE_KEY, "list", branchId, params],
    queryFn: () =>
      purchasesService.list({ ...params, branch_id: branchId ?? undefined }),
    enabled: !!branchId,
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });
}

// ─── Single purchase ──────────────────────────────────────────────────────────

export function usePurchase(id: number | undefined) {
  return useQuery({
    queryKey: [...BASE_KEY, id],
    queryFn: () => purchasesService.get(id!),
    enabled: id !== undefined && id > 0,
    staleTime: 1000 * 60,
  });
}

// ─── Create purchase ──────────────────────────────────────────────────────────

export function useCreatePurchase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePurchasePayload) =>
      purchasesService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Update purchase ──────────────────────────────────────────────────────────

export function useUpdatePurchase(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePurchasePayload) =>
      purchasesService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Delete purchase ──────────────────────────────────────────────────────────

export function useDeletePurchase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => purchasesService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Post purchase (ترحيل للمخزون) ────────────────────────────────────────────

export function usePostPurchase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => purchasesService.post(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
      qc.invalidateQueries({ queryKey: ["admin", "inventory"] });
    },
  });
}

// ─── Add payment ──────────────────────────────────────────────────────────────

export function useAddPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AddPaymentPayload }) =>
      purchasesService.addPayment(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}
