import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rolesService, type RolePayload } from "@/admin/services/roles.service";
import { useHasPermission } from "@/admin/hooks/usePermissions";

const KEY = ["admin", "roles"] as const;
const DENIED_MESSAGE = "غير مصرح لك بإدارة الأدوار";

export function useRoles() {
  return useQuery({
    queryKey: KEY,
    queryFn:  () => rolesService.list(),
    staleTime: 1000 * 60 * 10,
  });
}

export function useCreateRole() {
  const qc = useQueryClient();
  const canManageRoles = useHasPermission("roles.manage");
  return useMutation({
    mutationFn: (payload: RolePayload) => {
      if (!canManageRoles) throw new Error(DENIED_MESSAGE);
      return rolesService.create(payload);
    },
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateRole() {
  const qc = useQueryClient();
  const canManageRoles = useHasPermission("roles.manage");
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: RolePayload }) => {
      if (!canManageRoles) throw new Error(DENIED_MESSAGE);
      return rolesService.update(id, payload);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteRole() {
  const qc = useQueryClient();
  const canManageRoles = useHasPermission("roles.manage");
  return useMutation({
    mutationFn: (id: number) => {
      if (!canManageRoles) throw new Error(DENIED_MESSAGE);
      return rolesService.remove(id);
    },
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
