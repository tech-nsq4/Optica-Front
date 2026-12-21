import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { teamService } from "@/super-admin/services/team.service";

export function useTeamMembers() {
  return useQuery({
    queryKey: ["super-admin", "team", "members"],
    queryFn: () => teamService.list(),
    staleTime: 1000 * 60,
  });
}

export function useTeamRoleMatrix() {
  return useQuery({
    queryKey: ["super-admin", "team", "roles"],
    queryFn: () => teamService.roleMatrix(),
    staleTime: 1000 * 60 * 10,
  });
}

export function useInviteMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string; email: string; role: string }) =>
      teamService.invite(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["super-admin", "team", "members"] }),
  });
}

export function useUpdateTeamMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) =>
      teamService.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["super-admin", "team", "members"] }),
  });
}

export function useSuspendTeamMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => teamService.suspend(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["super-admin", "team", "members"] }),
  });
}

export function useActivateTeamMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => teamService.activate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["super-admin", "team", "members"] }),
  });
}

export function useChangeTeamMemberPassword() {
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: { password: string; password_confirmation: string; logout_all: boolean } }) =>
      teamService.changePassword(id, body),
  });
}
