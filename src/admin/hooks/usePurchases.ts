import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  purchasesService,
  type PurchasesListParams,
  type CreatePurchasePayload,
  type UpdatePurchasePayload,
  type AddPaymentPayload,
  type CreatePurchaseReturnPayload,
  type PurchaseReturnResponse,
  type PurchaseReturnsListParams,
  type PurchaseDetailResponse,
} from "@/admin/services/purchases.service";
import { useBranchContext } from "./useBranchContext";
import { useAppStore } from "@/shared/store/useAppStore";

const BASE_KEY = ["admin", "purchases"] as const;

// ─── Purchase list ────────────────────────────────────────────────────────────

export function usePurchases(params: PurchasesListParams = {}) {
  const branchId   = useBranchContext();
  const isLoggedIn = !!useAppStore((s) => s.adminToken);

  return useQuery({
    queryKey: [...BASE_KEY, "list", branchId, params],
    queryFn:  () => purchasesService.list({ ...params, branch_id: branchId }),
    enabled:  isLoggedIn,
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

const RETURN_KEY = ["admin", "purchase-returns"] as const;

export function usePurchaseReturns(params: PurchaseReturnsListParams = {}, enabled = true) {
  const branchId = useBranchContext();
  const isLoggedIn = !!useAppStore((state) => state.adminToken);
  const resolvedBranchId = params.branch_id === null ? undefined : params.branch_id ?? branchId;
  return useQuery({
    queryKey: [...RETURN_KEY, resolvedBranchId, params],
    queryFn: () => purchasesService.listReturns({ ...params, branch_id: resolvedBranchId }),
    enabled: isLoggedIn && enabled,
    staleTime: 30_000,
  });
}

export function usePurchaseReturn(id: number | undefined, enabled = true) {
  const isLoggedIn = !!useAppStore((state) => state.adminToken);
  return useQuery({
    queryKey: [...RETURN_KEY, "detail", id],
    queryFn: () => purchasesService.getReturn(id!),
    enabled: isLoggedIn && enabled && id != null && id > 0,
  });
}

export function useCreatePurchaseReturn(purchaseId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePurchaseReturnPayload) => purchasesService.createReturn(purchaseId, payload),
    onSuccess: (response: PurchaseReturnResponse) => {
      if (response.data.purchase) {
        queryClient.setQueryData<PurchaseDetailResponse>(
          [...BASE_KEY, purchaseId],
          (current) => current ? { ...current, data: { ...current.data, purchase: response.data.purchase! } } : current,
        );
      }
      void queryClient.invalidateQueries({ queryKey: BASE_KEY });
      void queryClient.invalidateQueries({ queryKey: RETURN_KEY });
      void queryClient.invalidateQueries({ queryKey: ["admin", "inventory"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "treasury"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "reports"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "journal"] });
    },
  });
}
