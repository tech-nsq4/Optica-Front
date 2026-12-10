import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { brandsService, type BrandPayload } from "@/admin/services/brands.service";

const QUERY_KEY = ["admin", "brands"] as const;

/** Fetch the full brands list (active only by default). */
export function useAdminBrands(params?: { active_only?: boolean; q?: string }) {
  return useQuery({
    queryKey: [...QUERY_KEY, params],
    queryFn: () => brandsService.list(params),
    staleTime: 1000 * 60 * 10,
  });
}

/** Fetch a single brand by id. */
export function useAdminBrand(id: number) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () => brandsService.get(id),
    enabled: id > 0,
    staleTime: 1000 * 60 * 10,
  });
}

/** Create a new brand, then invalidate the list. */
export function useCreateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BrandPayload) => brandsService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

/** Update a brand, then invalidate the list and the single-brand cache. */
export function useUpdateBrand(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BrandPayload) => brandsService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

/** Delete a brand, then invalidate the list. */
export function useDeleteBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => brandsService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
