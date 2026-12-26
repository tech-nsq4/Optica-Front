import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  suppliersService,
  type CreateSupplierPayload,
  type UpdateSupplierPayload,
} from "@/admin/services/suppliers.service";

const KEY = ["admin", "suppliers"] as const;

export function useSuppliers(enabled = true) {
  return useQuery({
    queryKey: KEY,
    queryFn:  () => suppliersService.list(),
    staleTime: 1000 * 60,
    enabled,
  });
}

export function useSupplier(id: number) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn:  () => suppliersService.get(id),
    enabled:  !!id,
    staleTime: 1000 * 60,
  });
}

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSupplierPayload) => suppliersService.create(payload),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateSupplierPayload }) =>
      suppliersService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => suppliersService.delete(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
