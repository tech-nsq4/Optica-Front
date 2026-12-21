import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { insurersService, type InsurerPayload } from "@/admin/services/insurers.service";
import { usePermissions } from "@/admin/hooks/usePermissions";

const QUERY_KEY = ["admin", "insurers"] as const;

/** Fetch the full insurers list. */
export function useAdminInsurers(params?: { active_only?: boolean }) {
  const permissions = usePermissions();
  
  // Check if user has permission to view insurance
  const canViewInsurance = permissions.includes('*') || 
                           permissions.includes('insurance.view') ||
                           permissions.includes('insurance.submit');
  
  return useQuery({
    queryKey: [...QUERY_KEY, params],
    queryFn: () => insurersService.list(params),
    staleTime: 1000 * 60 * 10,
    enabled: canViewInsurance, // Only fetch if user has permission
  });
}

/** Create a new insurer, then invalidate the list. */
export function useCreateInsurer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: InsurerPayload) => insurersService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

/** Update an insurer, then invalidate the list. */
export function useUpdateInsurer(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: InsurerPayload) => insurersService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

/** Delete an insurer, then invalidate the list. */
export function useDeleteInsurer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => insurersService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}
