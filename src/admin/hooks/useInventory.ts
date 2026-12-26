import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { inventoryService } from "@/admin/services/inventory.service";
import type { InventoryListParams, ProductPayload } from "@/admin/services/inventory.service";
import { useEffectiveBranchContext as useBranchContext } from "./useBranchContext";
import { useAppStore } from "@/shared/store/useAppStore";

export function useInventory(params: InventoryListParams = {}) {
  const branchId   = useBranchContext();
  const isLoggedIn = !!useAppStore((s) => s.adminToken);

  return useQuery({
    queryKey: ["admin", "inventory", branchId, params],
    queryFn:  () => inventoryService.list({ ...params, branch_id: branchId }),
    enabled:  isLoggedIn,
    staleTime: 1000 * 60 * 5,
  });
}

export function useProducts(params: { q?: string; category?: string } = {}) {
  const branchId   = useBranchContext();
  const isLoggedIn = !!useAppStore((s) => s.adminToken);

  return useQuery({
    queryKey: ["admin", "products", branchId, params],
    queryFn:  () => inventoryService.products({ ...params, branch_id: branchId }),
    enabled:  isLoggedIn,
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProductPayload) => inventoryService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "inventory"] });
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
    },
  });
}

export function useUpdateProduct(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<ProductPayload>) => inventoryService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "inventory"] });
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
    },
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: ["admin", "product", id],
    queryFn: () => inventoryService.get(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
}
