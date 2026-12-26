import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  teamService,
  type TeamListParams,
  type CreateMemberPayload,
  type UpdateMemberPayload,
  type ResetPasswordPayload,
} from "@/admin/services/team.service";
import { usePermissions } from "@/admin/hooks/usePermissions";
import { useEffectiveBranchContext as useBranchContext } from "@/admin/hooks/useBranchContext";
import { useAppStore } from "@/shared/store/useAppStore";

const KEY = ["admin", "team"] as const;

function requireTeamManage(permissions: string[]) {
  if (!permissions.includes("*") && !permissions.includes("team.manage")) {
    throw new Error("غير مصرح لك بإدارة الموظفين");
  }
}

export function useTeam(params?: TeamListParams) {
  const permissions = usePermissions();
  const branchId    = useBranchContext();
  const isLoggedIn  = !!useAppStore((s) => s.adminToken);

  const canViewTeam = permissions.includes("*") || permissions.includes("team.manage");

  return useQuery({
    queryKey: [...KEY, branchId, params],
    queryFn:  () => teamService.list({ ...params, branch_id: branchId }),
    staleTime: 1000 * 60,
    enabled:  isLoggedIn && canViewTeam,
  });
}

export function useTeamMember(id: number) {
  const permissions = usePermissions();
  return useQuery({
    queryKey: [...KEY, id],
    queryFn:  () => teamService.get(id),
    enabled:  !!id && (permissions.includes("*") || permissions.includes("team.manage")),
    staleTime: 1000 * 60,
  });
}

export function useCreateMember() {
  const qc = useQueryClient();
  const permissions = usePermissions();
  return useMutation({
    mutationFn: (payload: CreateMemberPayload) => {
      requireTeamManage(permissions);
      return teamService.create(payload);
    },
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateMember() {
  const qc = useQueryClient();
  const permissions = usePermissions();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateMemberPayload }) => {
      requireTeamManage(permissions);
      return teamService.update(id, payload);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useResetPassword() {
  const qc = useQueryClient();
  const permissions = usePermissions();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ResetPasswordPayload }) => {
      requireTeamManage(permissions);
      return teamService.resetPassword(id, payload);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useSuspendMember() {
  const qc = useQueryClient();
  const permissions = usePermissions();
  return useMutation({
    mutationFn: (id: number) => {
      requireTeamManage(permissions);
      return teamService.suspend(id);
    },
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useActivateMember() {
  const qc = useQueryClient();
  const permissions = usePermissions();
  return useMutation({
    mutationFn: (id: number) => {
      requireTeamManage(permissions);
      return teamService.activate(id);
    },
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useLogoutAllMember() {
  const permissions = usePermissions();
  return useMutation({
    mutationFn: (id: number) => {
      requireTeamManage(permissions);
      return teamService.logoutAll(id);
    },
  });
}
