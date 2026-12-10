import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rolesService, type RolePayload } from "@/admin/services/roles.service";

const KEY = ["admin", "roles"] as const;

export function useRoles() {
  return useQuery({
    queryKey: KEY,
    queryFn:  () => rolesService.list(),
    staleTime: 1000 * 60 * 10,
  });
}

export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RolePayload) => rolesService.create(payload),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: RolePayload }) =>
      rolesService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => rolesService.remove(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
