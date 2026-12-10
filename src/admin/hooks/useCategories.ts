import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  categoriesService,
  type CategoryPayload,
} from "@/admin/services/categories.service";

const QUERY_KEY = ["admin", "categories"] as const;

/** Fetch the full categories list. */
export function useAdminCategories() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => categoriesService.list(),
    staleTime: 1000 * 60 * 10,
  });
}

/** Fetch a single category by id. */
export function useAdminCategory(id: number) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () => categoriesService.get(id),
    enabled: id > 0,
    staleTime: 1000 * 60 * 10,
  });
}

/** Create a new category, then invalidate the list. */
export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CategoryPayload) => categoriesService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

/** Update a category, then invalidate the list. */
export function useUpdateCategory(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CategoryPayload) =>
      categoriesService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

/** Delete a category — will reject with error if it is a system category. */
export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => categoriesService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
