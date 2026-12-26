import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { posService, type SalePayload, type CreateHoldPayload } from "@/admin/services/pos.service";
import { prescriptionsService } from "@/admin/services/prescriptions.service";

// ─── Products ─────────────────────────────────────────────────────────────────

export function usePOSProducts(params: { branch_id: number; q?: string; category?: string }) {
  return useQuery({
    queryKey: ["pos", "products", params],
    queryFn: () => posService.products(params),
    enabled: params.branch_id > 0,
    staleTime: 1000 * 60 * 5,
  });
}

// ─── Customers ────────────────────────────────────────────────────────────────

export function usePOSCustomers(q: string) {
  return useQuery({
    queryKey: ["pos", "customers", q],
    queryFn: () => posService.customers(q),
    staleTime: 1000 * 30,
  });
}

// ─── Prescriptions ────────────────────────────────────────────────────────────

/**
 * Fetch final prescriptions for a specific customer (for POS prescription dropdown).
 * 
 * NOTE: Backend endpoint support status unknown - if backend ignores customer_id filter,
 * we fall back to client-side filtering in the component (see InvoicePanel.tsx).
 * 
 * Endpoint: GET /subscriber/prescriptions?customer_id=X&status=final
 */
export function usePOSPrescriptions(customerId: number | null) {
  return useQuery({
    queryKey: ["pos", "prescriptions", customerId],
    queryFn: () => prescriptionsService.list({ customer_id: customerId ?? undefined, status: "final" }),
    enabled: !!customerId,
    staleTime: 1000 * 60, // 1 minute
  });
}

// ─── Labs ─────────────────────────────────────────────────────────────────────

export function usePOSLabs() {
  return useQuery({
    queryKey: ["pos", "labs"],
    queryFn: () => posService.labs(),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// ─── Sale ─────────────────────────────────────────────────────────────────────

export function useCreateSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: SalePayload) => posService.createSale(payload),
    onSuccess: () => {
      // Invalidate holds and products (stock may have changed)
      qc.invalidateQueries({ queryKey: ["pos", "holds"] });
      qc.invalidateQueries({ queryKey: ["pos", "products"] });
      // Refresh dashboard so "مبيعات اليوم" updates immediately after each sale
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    },
  });
}

// ─── Sellers ─────────────────────────────────────────────────────────────────

export function usePOSSellers(branchId?: number) {
  return useQuery({
    queryKey: ["pos", "sellers", branchId],
    queryFn:  () => posService.sellers(branchId),
    staleTime: 1000 * 60 * 5,
  });
}

// ─── Holds ────────────────────────────────────────────────────────────────────

export function usePOSHolds(branch_id: number) {
  return useQuery({
    queryKey: ["pos", "holds", branch_id],
    queryFn: () => posService.holds(branch_id),
    enabled: branch_id > 0,
    staleTime: 1000 * 30,
  });
}

export function useCreateHold() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateHoldPayload) => posService.createHold(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos", "holds"] }),
  });
}

export function useDeleteHold() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => posService.deleteHold(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos", "holds"] }),
  });
}
