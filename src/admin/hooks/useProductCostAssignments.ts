import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productCostAssignmentsService } from "@/admin/services/productCostAssignments.service";

export const productCostAssignmentKeys = {
  unknown: ["admin", "products", "unknown-cost"] as const,
  assignments: (productId?: number) => ["admin", "products", "cost-assignments", productId ?? "all"] as const,
};

export function useUnknownCostProducts(enabled = true) {
  return useQuery({
    queryKey: productCostAssignmentKeys.unknown,
    queryFn: () => productCostAssignmentsService.unknownCost(),
    enabled,
  });
}

export function useCostAssignments(productId?: number, enabled = true) {
  return useQuery({
    queryKey: productCostAssignmentKeys.assignments(productId),
    queryFn: () => productCostAssignmentsService.assignments(productId),
    enabled,
  });
}

function invalidateCostRelatedQueries(queryClient: ReturnType<typeof useQueryClient>) {
  for (const queryKey of [
    ["admin", "products", "unknown-cost"],
    ["admin", "products", "cost-assignments"],
    ["admin", "inventory"],
    ["admin", "products"],
    ["admin", "product"],
    ["admin", "reports"],
    ["admin", "journal"],
  ]) {
    void queryClient.invalidateQueries({ queryKey });
  }
}

export function useCreateCostAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, unitCost, notes }: { productId: number; unitCost: number; notes?: string }) =>
      productCostAssignmentsService.create(productId, { unit_cost: unitCost, ...(notes ? { notes } : {}) }),
    onSuccess: () => invalidateCostRelatedQueries(queryClient),
  });
}

export function useCancelCostAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      productCostAssignmentsService.cancel(id, reason),
    onSuccess: () => invalidateCostRelatedQueries(queryClient),
  });
}
