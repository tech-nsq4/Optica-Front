import { Loader2, Pencil, Lock, Inbox, UserCheck, UserX, KeyRound } from "lucide-react";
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
const HIDE_SCROLL = "[&::-webkit-scrollbar]:hidden [scrollbar-width:none]";
const HEADERS = ["العضو", "الدور", "التحقق الثنائي", "آخر دخول", "الحالة", ""];

const AVATARS = [
  "from-indigo-400 to-indigo-600",
  "from-violet-400 to-violet-600",
  "from-emerald-400 to-emerald-600",
  "from-sky-400 to-sky-600",
  "from-orange-400 to-orange-500",
  "from-rose-400 to-rose-600",
];

interface Props {
  members: TeamMember[];
  loading?: boolean;
  onSuspend: (m: TeamMember) => void;
  onActivate: (m: TeamMember) => void;
  onEdit: (m: TeamMember) => void;
  onChangePassword: (m: TeamMember) => void;
  suspendingId?: number | null;
  activatingId?: number | null;
}

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {children}
    </span>
  );
}

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2);
}

export function MembersTable({
  members,
  loading,
  onSuspend,
  onActivate,
  onEdit,
  onChangePassword,
  suspendingId,
  activatingId,
}: Props) {
  return (
    <div
      dir="rtl"
      className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className={cn("overflow-x-auto", HIDE_SCROLL)}>
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50">
              {HEADERS.map((h, i) => (
                <th key={i} className="px-5 py-3 text-right text-xs font-semibold text-slate-400">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading &&
              [0, 1, 2].map((i) => (
                <tr key={i}>
                  <td colSpan={HEADERS.length} className="px-5 py-4">
                    <div className="h-5 animate-pulse rounded bg-slate-50" />
                  </td>
                </tr>
              ))}

            {!loading && members.length === 0 && (
              <tr>
                <td colSpan={HEADERS.length} className="py-14">
                  <div className="flex flex-col items-center gap-3">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-300 ring-8 ring-slate-50/60">
                      <Inbox className="h-7 w-7" />
                    </span>
                    <p className="text-xs text-slate-400">لا يوجد أعضاء</p>
                  </div>
                </td>
              </tr>
            )}

            {!loading &&
              members.map((m, i) => {
                const twoFa = twoFaInfo(m);
                const isSuspending = suspendingId === m.id;
                const isActivating = activatingId === m.id;
                const isSuspended = m.status === "suspended" || !m.is_active;

                return (
                  <tr key={m.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white shadow-sm",
                            AVATARS[i % AVATARS.length]
                          )}
                        >
                          {initials(m.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-800">{m.name}</p>
                          <p dir="ltr" className="truncate text-start font-mono text-[11px] text-slate-400">
                            {m.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600">
                        {roleLabelFromMember(m)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge className={twoFa.color}>{twoFa.label}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-500">{timeAgo(m.last_login_at)}</td>
                    <td className="px-5 py-3.5">
                      <Badge className={statusColor(m)}>{statusLabel(m)}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        {m.is_protected ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-400 ring-1 ring-slate-100">
                            <Lock className="h-3 w-3" />
                            محمي
                          </span>
                        ) : (
                          <>
                            <button
                              onClick={() => onEdit(m)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-100 transition hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Pencil className="h-3 w-3" />
                              تعديل
                            </button>

                            <button
                              onClick={() => onChangePassword(m)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-100 transition hover:bg-amber-50 hover:text-amber-600"
                            >
                              <KeyRound className="h-3 w-3" />
                              كلمة المرور
                            </button>

                            {isSuspended ? (
                              <button
                                onClick={() => onActivate(m)}
                                disabled={isActivating}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-100 transition hover:bg-emerald-50 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isActivating ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <UserCheck className="h-3 w-3" />
                                )}
                                إعادة تفعيل
                              </button>
                            ) : (
                              <button
                                onClick={() => onSuspend(m)}
                                disabled={isSuspending}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-100 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isSuspending ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <UserX className="h-3 w-3" />
                                )}
                                إيقاف
                              </button>
                            )}
                          </>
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