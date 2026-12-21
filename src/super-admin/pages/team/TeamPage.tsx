import { useState } from "react";
import { AlertCircle } from "lucide-react";
import {
  useTeamMembers,
  useTeamRoleMatrix,
  useInviteMember,
  useSuspendTeamMember,
  useActivateTeamMember,
  useUpdateTeamMember,
  useChangeTeamMemberPassword,
} from "@/super-admin/hooks/useTeam";
import type { TeamMember } from "@/super-admin/services/team.service";
import { TeamHeader }        from "./TeamHeader";
import { MembersTable }      from "./MembersTable";
import { PermissionsTable }  from "./PermissionsTable";
import { AddMemberModal }    from "./AddMemberModal";
import { ChangePasswordModal } from "./ChangePasswordModal";

function errorText(err: unknown): string {
  const e = err as {
    response?: { data?: { message?: string; errors?: Record<string, string[]> } };
    message?: string;
  };
  const first = e?.response?.data?.errors && Object.values(e.response.data.errors)[0]?.[0];
  return first ?? e?.response?.data?.message ?? e?.message ?? "حدث خطأ غير متوقع";
}

export function TeamPage() {
  const [modal, setModal] = useState<{ open: boolean; member: TeamMember | null }>({
    open: false,
    member: null,
  });
  const [pwModal, setPwModal] = useState<TeamMember | null>(null);

  const membersQuery = useTeamMembers();
  const matrixQuery = useTeamRoleMatrix();
  const inviteMutation    = useInviteMember();
  const suspendMutation   = useSuspendTeamMember();
  const activateMutation  = useActivateTeamMember();
  const updateMutation    = useUpdateTeamMember();
  const changePwMutation  = useChangeTeamMemberPassword();

  const members = membersQuery.data?.data.members ?? [];
  const roles = matrixQuery.data?.data.roles ?? [];
  const permissions = matrixQuery.data?.data.permissions ?? [];

  const closeModal = () => {
    inviteMutation.reset();
    updateMutation.reset();
    setModal({ open: false, member: null });
  };

  const handleSuspend = (m: TeamMember) => {
    if (!window.confirm(`إيقاف العضو «${m.name}»؟`)) return;
    suspendMutation.mutate(m.id);
  };

  const actionError = suspendMutation.isError
    ? errorText(suspendMutation.error)
    : updateMutation.isError && !modal.open
      ? errorText(updateMutation.error)
      : null;

  const modalError = modal.member
    ? updateMutation.isError ? errorText(updateMutation.error) : null
    : inviteMutation.isError ? errorText(inviteMutation.error) : null;

  return (
    <div className="mx-auto space-y-5 p-5" dir="rtl">
      <TeamHeader
        members={members}
        loading={membersQuery.isLoading}
        onAdd={() => {
          inviteMutation.reset();
          setModal({ open: true, member: null });
        }}
      />

      {membersQuery.isError && (
        <div className="flex items-center justify-center gap-2 rounded-2xl bg-white py-10 text-sm text-red-500 ring-1 ring-slate-100">
          <AlertCircle className="h-4 w-4" />
          {errorText(membersQuery.error)}
        </div>
      )}

      {actionError && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {actionError}
        </div>
      )}

      {!membersQuery.isError && (
        <MembersTable
          members={members}
          loading={membersQuery.isLoading}
          onSuspend={handleSuspend}
          onActivate={(m) => activateMutation.mutate(m.id)}
          onEdit={(m) => {
            updateMutation.reset();
            setModal({ open: true, member: m });
          }}
          onChangePassword={(m) => {
            changePwMutation.reset();
            setPwModal(m);
          }}
          suspendingId={suspendMutation.isPending ? suspendMutation.variables : null}
          activatingId={
            updateMutation.isPending && !modal.open
              ? (updateMutation.variables as { id: number } | undefined)?.id ?? null
              : null
          }
        />
      )}

      {matrixQuery.isError ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl bg-white py-10 text-sm text-red-500 ring-1 ring-slate-100">
          <AlertCircle className="h-4 w-4" />
          {errorText(matrixQuery.error)}
        </div>
      ) : (
        <PermissionsTable roles={roles} permissions={permissions} loading={matrixQuery.isLoading} />
      )}

      {modal.open && (
        <AddMemberModal
          onClose={closeModal}
          roles={roles}
          member={modal.member}
          onInvite={(body) => inviteMutation.mutate(body, { onSuccess: closeModal })}
          inviting={inviteMutation.isPending}
          onUpdate={(body) =>
            updateMutation.mutate({ id: modal.member!.id, body }, { onSuccess: closeModal })
          }
          updating={updateMutation.isPending}
          error={modalError}
        />
      )}

      {pwModal && (
        <ChangePasswordModal
          member={pwModal}
          onClose={() => { changePwMutation.reset(); setPwModal(null); }}
          onSubmit={(body) =>
            changePwMutation.mutate(
              { id: pwModal.id, body },
              { onSuccess: () => setPwModal(null) }
            )
          }
          loading={changePwMutation.isPending}
          error={changePwMutation.isError ? errorText(changePwMutation.error) : null}
        />
      )}
    </div>
  );
}