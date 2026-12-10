import { Loader2, Pencil } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { TeamMember } from "@/super-admin/services/team.service";
import {
  roleLabelFromMember,
  twoFaInfo,
  statusLabel,
  statusColor,
  timeAgo,
} from "./teamData";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  members: TeamMember[];
  loading?: boolean;
  onSuspend: (m: TeamMember) => void;
  onActivate: (m: TeamMember) => void;
  onEdit: (m: TeamMember) => void;
  suspendingId?: number | null;
}

export function MembersTable({ members, loading, onSuspend, onActivate, onEdit, suspendingId }: Props) {
  return (
    <div className="card overflow-hidden bg-white" style={{ boxShadow: SHADOW }}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50">
              {["العضو", "الدور", "التحقق الثنائي", "آخر دخول", "الحالة", ""].map((h) => (
                <th key={h} className="border border-slate-200 px-4 py-3 text-right text-xs font-semibold text-slate-500">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading &&
              [0, 1, 2].map((i) => (
                <tr key={i}>
                  <td colSpan={6} className="border border-slate-200 px-4 py-4">
                    <div className="h-5 animate-pulse rounded bg-slate-50" />
                  </td>
                </tr>
              ))}

            {!loading && members.length === 0 && (
              <tr>
                <td colSpan={6} className="border border-slate-200 p-10 text-center text-sm text-slate-400">
                  لا يوجد أعضاء
                </td>
              </tr>
            )}

            {!loading &&
              members.map((m) => {
                const twoFa = twoFaInfo(m);
                const isSuspending = suspendingId === m.id;
                const isSuspended = m.status === "suspended" || !m.is_active;
                return (
                  <tr key={m.id} className="transition hover:bg-slate-50">
                    <td className="border border-slate-200 px-4 py-4">
                      <p className="text-sm font-bold text-slate-800">{m.name}</p>
                      <p className="font-mono text-[11px] text-slate-400" dir="ltr">{m.email}</p>
                    </td>
                    <td className="border border-slate-200 px-4 py-4 text-sm text-slate-600">
                      {roleLabelFromMember(m)}
                    </td>
                    <td className="border border-slate-200 px-4 py-4">
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold", twoFa.color)}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                        {twoFa.label}
                      </span>
                    </td>
                    <td className="border border-slate-200 px-4 py-4 text-sm text-slate-500">
                      {timeAgo(m.last_login_at)}
                    </td>
                    <td className="border border-slate-200 px-4 py-4">
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold", statusColor(m))}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                        {statusLabel(m)}
                      </span>
                    </td>
                    <td className="border border-slate-200 px-4 py-4 text-left">
                      <div className="flex items-center justify-end gap-3">
                        {!m.is_protected && (
                          <button
                            onClick={() => onEdit(m)}
                            className="flex cursor-pointer items-center gap-1 text-xs text-slate-400 transition hover:text-indigo-500"
                          >
                            <Pencil className="h-3 w-3" />
                            تعديل
                          </button>
                        )}
                        {m.is_protected ? (
                          <span className="text-xs text-slate-300">محمي</span>
                        ) : isSuspended ? (
                          <button
                            onClick={() => onActivate(m)}
                            className="cursor-pointer text-xs text-slate-400 transition hover:text-emerald-600"
                          >
                            إعادة تفعيل
                          </button>
                        ) : (
                          <button
                            onClick={() => onSuspend(m)}
                            disabled={isSuspending}
                            className="flex cursor-pointer items-center gap-1 text-xs text-slate-400 transition hover:text-red-500 disabled:opacity-50"
                          >
                            {isSuspending && <Loader2 className="h-3 w-3 animate-spin" />}
                            إيقاف
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
