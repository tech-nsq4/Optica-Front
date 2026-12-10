import type { TeamPermission, TeamRole } from "@/super-admin/services/team.service";
import { grantDisplay, roleLabelFromRole, permissionLabel } from "./teamData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

function PermCell({ value }: { value: boolean | string }) {
  if (value === true)  return <span className="text-base font-bold text-emerald-500">✓</span>;
  if (value === false) return <span className="text-sm text-slate-300">—</span>;
  return <span className="text-xs font-medium text-indigo-500">{value}</span>;
}

interface Props {
  roles: TeamRole[];
  permissions: TeamPermission[];
  loading?: boolean;
}

export function PermissionsTable({ roles, permissions, loading }: Props) {
  return (
    <div dir="rtl" className="card overflow-hidden bg-white text-right" style={{ boxShadow: SHADOW }}>
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-right text-base font-bold text-slate-800">أدوار فريق المنصة</h2>
      </div>
      <div className="overflow-x-auto">
        <table dir="rtl" className="w-full border-collapse text-right">
          <thead>
            <tr className="bg-slate-50">
              <th className="border border-slate-200 px-4 py-3 text-right text-xs font-semibold text-slate-500">
                الصلاحية
              </th>
              {roles.map((r) => (
                <th
                  key={r.key}
                  className="border border-slate-200 px-4 py-3 text-right text-xs font-semibold text-slate-500"
                >
                  {roleLabelFromRole(r)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading &&
              [0, 1, 2].map((i) => (
                <tr key={i}>
                  <td colSpan={roles.length + 1} className="border border-slate-200 px-4 py-4">
                    <div className="h-5 animate-pulse rounded bg-slate-50" />
                  </td>
                </tr>
              ))}

            {!loading &&
              permissions.map((p) => (
                <tr key={p.key} className="transition hover:bg-slate-50">
                  <td className="border border-slate-200 px-4 py-3 text-right text-sm text-slate-700">
                    {permissionLabel(p.key, p.label)}
                  </td>
                  {roles.map((r) => (
                    <td key={r.key} className="border border-slate-200 px-4 py-3 text-right">
                      <PermCell value={grantDisplay(p.grants?.[r.key] ?? "deny")} />
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}