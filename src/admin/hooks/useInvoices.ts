import { useQuery } from "@tanstack/react-query";
import {
  invoicesService,
  type InvoicesListParams,
} from "@/admin/services/invoices.service";
import { useBranchContext } from "./useBranchContext";

const BASE_KEY = ["admin", "invoices"] as const;

// ─── Invoice list ─────────────────────────────────────────────────────────────

export function useInvoices(params: InvoicesListParams = {}) {
  const branchId = useBranchContext();
  
  return useQuery({
    queryKey: [...BASE_KEY, "list", branchId, params],
    queryFn: () => invoicesService.list({ ...params, branch_id: branchId ?? undefined }),
    enabled: !!branchId,
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });
}

// ─── Single invoice ───────────────────────────────────────────────────────────

export function useInvoice(invoiceId: number | string | undefined) {
  return useQuery({
    queryKey: [...BASE_KEY, invoiceId],
    queryFn: () => invoicesService.get(invoiceId!),
    enabled: invoiceId !== undefined && invoiceId !== "",
    staleTime: 1000 * 60,
  });
}

// ─── Return context ───────────────────────────────────────────────────────────

export function useInvoiceReturnContext(invoiceId: number | string | undefined) {
  return useQuery({
    queryKey: [...BASE_KEY, invoiceId, "return"],
    queryFn: () => invoicesService.getReturnContext(invoiceId!),
    enabled: invoiceId !== undefined && invoiceId !== "",
    staleTime: 1000 * 60,
  });
}

// ─── Credit notes ─────────────────────────────────────────────────────────────

export function useInvoiceCreditNotes(invoiceId: number | string | undefined) {
  return useQuery({
    queryKey: [...BASE_KEY, invoiceId, "credit-notes"],
    queryFn: () => invoicesService.getCreditNotes(invoiceId!),
    enabled: invoiceId !== undefined && invoiceId !== "",
    staleTime: 1000 * 60,
  });
}
