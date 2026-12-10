import { useState } from "react";
import { useTeamMembers, useTeamRoleMatrix, useInviteMember, useSuspendTeamMember, useUpdateTeamMember } from "@/super-admin/hooks/useTeam";
import type { TeamMember } from "@/super-admin/services/team.service";
import { TeamHeader } from "./TeamHeader";
import { MembersTable } from "./MembersTable";
import { PermissionsTable } from "./PermissionsTable";
import { AddMemberModal } from "./AddMemberModal";

export function TeamPage() {
  const [modal, setModal] = useState<{ open: boolean; member: TeamMember | null }>({
    open: false,
    member: null,
  });

  const membersQuery = useTeamMembers();
  const matrixQuery = useTeamRoleMatrix();
  const inviteMutation = useInviteMember();
  const suspendMutation = useSuspendTeamMember();
  const updateMutation = useUpdateTeamMember();

  const members = membersQuery.data?.data.members ?? [];
  const roles = matrixQuery.data?.data.roles ?? [];
  const permissions = matrixQuery.data?.data.permissions ?? [];

  const closeModal = () => setModal({ open: false, member: null });

  return (
    <div className="mx-auto space-y-5 p-5" dir="rtl">
      <TeamHeader onAdd={() => setModal({ open: true, member: null })} />
      <MembersTable
        members={members}
        loading={membersQuery.isLoading}
        onSuspend={(m) => suspendMutation.mutate(m.id)}
        onActivate={(m) => updateMutation.mutate({ id: m.id, body: { is_active: true } })}
        onEdit={(m) => setModal({ open: true, member: m })}
        suspendingId={suspendMutation.isPending ? suspendMutation.variables : null}
      />
      <PermissionsTable
        roles={roles}
        permissions={permissions}
        loading={matrixQuery.isLoading}
      />
      {modal.open && (
        <AddMemberModal
          onClose={closeModal}
          roles={roles}
          member={modal.member}
          onInvite={(body) =>
            inviteMutation.mutate(body, {
              onSuccess: () => setModal({ open: false, member: null }),
            })
          }
          inviting={inviteMutation.isPending}
          onUpdate={(body) =>
            updateMutation.mutate(
              { id: modal.member!.id, body },
              { onSuccess: () => setModal({ open: false, member: null }) }
            )
          }
          updating={updateMutation.isPending}
          error={
            (modal.member ? updateMutation.isError : inviteMutation.isError)
              ? ((modal.member ? updateMutation.error : inviteMutation.error) as Error).message
              : null
          }
        />
      )}
    </div>
  );
}
