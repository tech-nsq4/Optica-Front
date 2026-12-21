import { EmpSectionCard } from "./shared/EmpSectionCard";
import { EmpSelect }      from "./shared/EmpSelect";
import { useRoles }       from "@/admin/hooks/useRoles";

interface Props {
  roleId: number | null;
  setRoleId: (id: number, name: string) => void;
  roleName: string;
}

export function RoleSection({ roleId, setRoleId, roleName }: Props) {
  const { data } = useRoles();
  const roles = data?.data.roles ?? [];

  const perms = roles.find(r => r.id === roleId)?.permissions ?? [];

  return (
    <EmpSectionCard title="الدور" hint="الدور يحدد الشاشات والإجراءات.">
      <div className="space-y-4">
        <EmpSelect
          value={roleName}
          options={roles.map(r => r.name)}
          onChange={name => {
            const found = roles.find(r => r.name === name);
            if (found) setRoleId(found.id, found.name);
          }}
        />
        {perms.length > 0 && (
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 space-y-2">
            <p className="text-xs font-semibold text-slate-600 text-right mb-2">صلاحيات هذا الدور</p>
            <div className="flex flex-wrap gap-1.5">
              {perms.slice(0, 8).map(p => (
                <span key={p} className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600">
                  ✓ {p}
                </span>
              ))}
              {perms.length > 8 && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] text-slate-400">
                  +{perms.length - 8} أخرى
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </EmpSectionCard>
  );
}
