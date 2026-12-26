import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Pencil, ChevronDown, Shield, Loader2, KeyRound, LogOut } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/shared/lib/utils";
import { SHADOW, AUDIT_LOG } from "./employeesData";
import { EmployeeModal } from "./components/EmployeeModal";
import { useTeam, useSuspendMember, useActivateMember, useLogoutAllMember } from "@/admin/hooks/useTeam";
import { useAppStore } from "@/shared/store/useAppStore";
import type { TeamMember } from "@/admin/services/team.service";
import { ResetEmployeePasswordDialog } from "./components/ResetEmployeePasswordDialog";

const ROLE_FILTERS = ["كل الأدوار", "مالك المحل", "مدير فرع", "أخصائي بصريات", "كاشير", "محاسب", "مخزن"];
const STATUS_FILTERS = [
  { key: "all"       as const, label: "الكل"   },
  { key: "active"    as const, label: "نشط"    },
  { key: "suspended" as const, label: "موقوف"  },
];

export function EmployeesPage() {
  const navigate = useNavigate();

  const [search,         setSearch]         = useState("");
  const [filterRole,     setFilterRole]     = useState("كل الأدوار");
  const [filterStatus,   setFilterStatus]   = useState<"all" | "active" | "suspended">("all");
  const [showRoleDrop,   setShowRoleDrop]   = useState(false);
  const [editEmp,        setEditEmp]        = useState<TeamMember | null>(null);
  const [passwordEmp,    setPasswordEmp]    = useState<TeamMember | null>(null);

  // ── API ──────────────────────────────────────────────────────────────────
  const { data, isLoading } = useTeam({ per_page: 100 });
  const members  = data?.data.members ?? [];
  const usage    = data?.data.usage;

  const suspendMut  = useSuspendMember();
  const activateMut = useActivateMember();
  const logoutAllMut = useLogoutAllMember();

  const logoutAll = (member: TeamMember) => {
    if (!window.confirm(`تسجيل خروج ${member.name} من كل الأجهزة؟`)) return;
    logoutAllMut.mutate(member.id, {
      onSuccess: () => toast.success(`تم تسجيل خروج ${member.name} من كل الأجهزة`),
      onError: (error) => toast.error(error.message || "تعذر تسجيل الخروج من الأجهزة"),
    });
  };

  // ── Filter ───────────────────────────────────────────────────────────────
  const selectedBranchId = useAppStore(s => s.selectedBranchId);

  const filtered = useMemo(() => members.filter(m => {
    const matchSearch = !search || m.name.includes(search) || m.phone.includes(search);
    const matchRole   = filterRole === "كل الأدوار" || m.role.name === filterRole;
    const matchStatus =
      filterStatus === "all" ||
      (filterStatus === "active"    &&  m.is_active) ||
      (filterStatus === "suspended" && !m.is_active);
    // فلتر الفرع: لو المالك اختار فرع، اعرض الموظفين اللي عندهم الفرع ده أو all_branches
    const matchBranch = !selectedBranchId ||
      m.all_branches ||
      m.branches?.some(b => b.id === selectedBranchId) ||
      m.default_branch?.id === selectedBranchId;
    return matchSearch && matchRole && matchStatus && matchBranch;
  }), [members, search, filterRole, filterStatus, selectedBranchId]);

  return (
    <div className="p-6 w-full" dir="rtl" onClick={() => setShowRoleDrop(false)}>

      {/* Header + Filters */}
      <div className="rounded-2xl bg-white px-6 pt-5 pb-4 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-start justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">الموظفون</h1>
            <p className="text-xs text-slate-400 mt-1">
              {usage
                ? `${usage.used} موظفين من ${usage.limit} في باقتك.`
                : "كل موظف يدخل بجواله وكلمة مرور، ويرى فروعه وشاشاته فقط."
              }
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/employees/add")}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer active:scale-95"
            >
              <Plus className="h-4 w-4" />إضافة موظف
            </button>
            <button
              onClick={() => navigate("/roles")}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              <Shield className="h-4 w-4 text-slate-400" />الأدوار والصلاحيات
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap" onClick={e => e.stopPropagation()}>
          <div className="flex flex-1 min-w-48 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 focus-within:border-indigo-300 focus-within:bg-white transition">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="الاسم أو الجوال"
              className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none text-right"
            />
          </div>

          {/* Role filter */}
          <div className="relative">
            <button
              onClick={() => setShowRoleDrop(v => !v)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600 hover:border-indigo-300 hover:bg-white transition cursor-pointer"
            >
              <span>{filterRole}</span>
              <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", showRoleDrop && "rotate-180")} />
            </button>
            {showRoleDrop && (
              <div className="absolute top-full right-0 z-20 mt-1 w-44 rounded-xl border border-slate-100 bg-white py-1 max-h-52 overflow-y-auto" style={{ boxShadow: SHADOW }}>
                {ROLE_FILTERS.map(r => (
                  <button key={r} onClick={() => { setFilterRole(r); setShowRoleDrop(false); }}
                    className={cn("flex w-full px-4 py-2 text-sm transition cursor-pointer text-right", filterRole === r ? "bg-indigo-50 text-indigo-600 font-semibold" : "text-slate-700 hover:bg-slate-50")}>
                    {r}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {STATUS_FILTERS.map(s => (
              <button key={s.key} onClick={() => setFilterStatus(s.key)}
                className={cn("rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer",
                  filterStatus === s.key ? "bg-white text-slate-800 shadow-sm" : "text-slate-400 hover:text-slate-600")}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <table className="w-full text-right text-sm" dir="rtl">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["الموظف", "الجوال", "الدور", "الفرع الافتراضي", "آخر دخول", "الحالة", ""].map((h, i) => (
                  <th key={i} className="px-4 py-3 text-xs font-semibold text-slate-400 text-right">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(m => (
                <tr key={m.id} className="hover:bg-slate-50 transition group">
                  {/* Name */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                        {m.name.trim()[0]}
                      </div>
                      <p className="font-semibold text-slate-800">{m.name}</p>
                    </div>
                  </td>
                  {/* Phone */}
                  <td className="px-4 py-3 text-slate-500 font-mono text-xs" dir="ltr">{m.phone}</td>
                  {/* Role */}
                  <td className="px-4 py-3 text-slate-600">{m.role.name}</td>
                  {/* Branch */}
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600">
                      {m.all_branches ? "كل الفروع" : m.default_branch?.name ?? "—"}
                    </span>
                  </td>
                  {/* Last login */}
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {m.last_login_at
                      ? new Date(m.last_login_at).toLocaleString("ar-EG", {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                          timeZone: "Asia/Riyadh",
                        })
                      : "—"
                    }
                  </td>
                  {/* Status */}
                  <td className="px-4 py-3">
                    <span className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      m.is_active ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"
                    )}>
                      ● {m.is_active ? "نشط" : "موقوف"}
                    </span>
                  </td>
                  {/* Actions */}
                  <td className="px-4 py-3">
                    {m.is_owner ? (
                      <span className="text-[10px] text-slate-300 font-medium">محمي</span>
                    ) : (
                      <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <button
                          onClick={() => setEditEmp(m)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="إعادة تعيين كلمة المرور"
                          aria-label={`إعادة تعيين كلمة مرور ${m.name}`}
                          onClick={() => setPasswordEmp(m)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 transition cursor-pointer"
                        ><KeyRound className="h-3.5 w-3.5" /></button>
                        <button
                          type="button"
                          title="خروج من كل الأجهزة"
                          aria-label={`تسجيل خروج ${m.name} من كل الأجهزة`}
                          disabled={logoutAllMut.isPending}
                          onClick={() => logoutAll(m)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 hover:bg-amber-50 hover:text-amber-600 transition cursor-pointer disabled:opacity-50"
                        ><LogOut className="h-3.5 w-3.5" /></button>
                        <button
                          onClick={() => m.is_active ? suspendMut.mutate(m.id) : activateMut.mutate(m.id)}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[10px] font-bold transition cursor-pointer",
                            m.is_active
                              ? "bg-slate-100 text-slate-500 hover:bg-red-50 hover:text-red-500"
                              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          )}
                        >
                          {m.is_active ? "إيقاف" : "تفعيل"}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="flex h-32 items-center justify-center">
            <p className="text-sm text-slate-400">لا توجد نتائج</p>
          </div>
        )}

        <div className="flex items-center justify-between px-6 py-3 border-t border-slate-100">
          <span className="text-xs text-slate-400">{filtered.length} من {members.length} موظف</span>
        </div>
      </div>

      {/* Audit Log */}
      <div className="mt-5 rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-800 text-right">آخر التغييرات على الحسابات</h2>
        </div>
        <ul className="divide-y divide-slate-50">
          {AUDIT_LOG.map(log => (
            <li key={log.id} className="px-6 py-4 hover:bg-slate-50 transition">
              <p className="text-sm font-semibold text-slate-700 text-right">{log.text}</p>
              <p className="text-[11px] text-slate-400 mt-0.5 text-right">{log.sub}</p>
            </li>
          ))}
        </ul>
      </div>

      {editEmp && (
        <EmployeeModal employee={editEmp} onClose={() => setEditEmp(null)} />
      )}
      {passwordEmp && (
        <ResetEmployeePasswordDialog employee={passwordEmp} onClose={() => setPasswordEmp(null)} />
      )}
    </div>
  );
}
