import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  teamService,
  type TeamListParams,
  type CreateMemberPayload,
  type UpdateMemberPayload,
  type ResetPasswordPayload,
} from "@/admin/services/team.service";
import { usePermissions } from "@/admin/hooks/usePermissions";

const KEY = ["admin", "team"] as const;

export function useTeam(params?: TeamListParams) {
  const permissions = usePermissions();
  
  // Check if user has permission to view team
  const canViewTeam = permissions.includes('*') || 
                      permissions.includes('team.manage');
  
  return useQuery({
    queryKey: [...KEY, params],
    queryFn:  () => teamService.list(params),
    staleTime: 1000 * 60,
    enabled: canViewTeam, // Only fetch if user has permission
  });
}

export function useTeamMember(id: number) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn:  () => teamService.get(id),
    enabled:  !!id,
    staleTime: 1000 * 60,
  });
}

export function useCreateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMemberPayload) => teamService.create(payload),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateMemberPayload }) =>
      teamService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useResetPassword() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ResetPasswordPayload }) =>
      teamService.resetPassword(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useSuspendMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => teamService.suspend(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useActivateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => teamService.activate(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
