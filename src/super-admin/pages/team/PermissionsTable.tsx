import { Check, Minus, ShieldCheck } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { TeamPermission, TeamRole } from "@/super-admin/services/team.service";
import { grantDisplay, roleLabelFromRole, permissionLabel } from "./teamData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";
const HIDE_SCROLL = "[&::-webkit-scrollbar]:hidden [scrollbar-width:none]";

function PermCell({ value }: { value: boolean | string }) {
  if (value === true) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  }
  if (value === false) {
    return <Minus className="h-4 w-4 text-slate-300" />;
  }
  return (
    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600">
      {value}
    </span>
  );
}

interface Props {
  roles: TeamRole[];
  permissions: TeamPermission[];
  loading?: boolean;
}

export function PermissionsTable({ roles, permissions, loading }: Props) {
  return (
    <div
      dir="rtl"
      className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <ShieldCheck className="h-[18px] w-[18px]" />
        </span>
        <h2 className="text-sm font-bold text-slate-800">أدوار فريق المنصة</h2>
      </div>

      <div className={cn("overflow-x-auto", HIDE_SCROLL)}>
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50">
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-400">الصلاحية</th>
              {roles.map((r) => (
                <th key={r.key} className="px-5 py-3 text-center text-xs font-semibold text-slate-500">
                  {roleLabelFromRole(r)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading &&
              [0, 1, 2].map((i) => (
                <tr key={i}>
                  <td colSpan={roles.length + 1} className="px-5 py-4">
                    <div className="h-5 animate-pulse rounded bg-slate-50" />
                  </td>
                </tr>
              ))}

            {!loading &&
              permissions.map((p) => (
                <tr key={p.key} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3 text-sm text-slate-700">
                    {permissionLabel(p.key, p.label)}
                  </td>
                  {roles.map((r) => (
                    <td key={r.key} className="px-5 py-3 text-center">
                      <div className="flex items-center justify-center">
                        <PermCell value={grantDisplay(p.grants?.[r.key] ?? "deny")} />
                      </div>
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