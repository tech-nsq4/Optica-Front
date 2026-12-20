import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { billingService } from "@/super-admin/services/billing.service";

export function useBillingSummary() {
  return useQuery({
    queryKey: ["super-admin", "billing", "summary"],
    queryFn:  () => billingService.summary(),
    staleTime: 1000 * 60 * 2,
  });
}

export function useInvoices(page = 1) {
  return useQuery({
    queryKey: ["super-admin", "billing", "invoices", page],
    queryFn:  () => billingService.invoices(page),
    staleTime: 1000 * 60,
  });
}

export function useFailedPayments() {
  return useQuery({
    queryKey: ["super-admin", "billing", "failed-payments"],
    queryFn:  () => billingService.failedPayments(),
    staleTime: 1000 * 60,
  });
}

export function useCoupons() {
  return useQuery({
    queryKey: ["super-admin", "billing", "coupons"],
    queryFn:  () => billingService.coupons(),
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, unknown>) => billingService.createCoupon(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["super-admin", "billing", "coupons"] }),
  });
}

export function useRetryInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => billingService.retryInvoice(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["super-admin", "billing"] }),
  });
}
