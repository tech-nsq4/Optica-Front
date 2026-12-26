import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Store, ChevronLeft, LogOut, Loader2, AlertCircle, MapPin } from "lucide-react";
import { useAppStore } from "@/shared/store/useAppStore";
import { useSelectBranch, useAdminLogout } from "@/admin/hooks/useAdminAuth";
import { cn } from "@/shared/lib/utils";

export function SelectBranchPage() {
  const adminToken    = useAppStore((s) => s.adminToken);
  const branchSession = useAppStore((s) => s.branchSession);
  const adminUser     = useAppStore((s) => s.adminUser);
  const { selectBranch, isPending, error } = useSelectBranch();
  const { logout, loggingOut } = useAdminLogout();
  const [pendingId, setPendingId] = useState<number | null>(null);

  if (!adminToken) return <Navigate to="/login" replace />;

  if (!branchSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6f9]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!branchSession.requires_selection) return <Navigate to="/dashboard" replace />;

  const { branches, date } = branchSession;

  // date من السيرفر هو تاريخ الرياض الحالي (YYYY-MM-DD)، بنتنسّقه مباشرة بتوقيت UTC
  const today = new Intl.DateTimeFormat("ar-EG-u-ca-gregory", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));

  const initials = adminUser?.name?.trim().charAt(0).toUpperCase() ?? "U";

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 px-4 py-10"
      dir="rtl"
    >
      {/* خلفية زخرفية */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-lg space-y-6">

        {/* بطاقة المستخدم */}
        <div className="overflow-hidden rounded-3xl bg-white/10 backdrop-blur-md ring-1 ring-white/20">
          {/* Header strip */}
          <div className="flex items-center justify-between gap-4 px-6 pt-6 pb-0">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/80">
              {adminUser?.subscriber?.name}
            </span>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut || isPending}
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/70 transition hover:bg-white/20 hover:text-white disabled:opacity-50"
            >
              {loggingOut
                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                : <LogOut className="h-3.5 w-3.5" />
              }
              خروج
            </button>
          </div>

          {/* Avatar + name */}
          <div className="flex items-center gap-4 px-6 py-6">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-500 text-2xl font-extrabold text-white shadow-lg">
              {initials}
            </span>
            <div>
              <h1 className="text-2xl font-extrabold text-white">
                أهلاً، {adminUser?.name}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-indigo-200">
                <span>{today}</span>
              </p>
            </div>
          </div>
        </div>

        {/* عنوان الاختيار */}
        <div className="text-center">
          <h2 className="text-xl font-extrabold text-white">
            هتشتغل في أنهي فرع النهارده؟
          </h2>
          <p className="mt-1 text-sm text-indigo-300">اختر الفرع للمتابعة</p>
        </div>

        {/* خطأ */}
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-2xl border border-red-400/30 bg-red-500/20 px-4 py-3 text-sm text-red-200 backdrop-blur-sm"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}

        {/* قائمة الفروع */}
        {branches.length === 0 ? (
          <div className="rounded-3xl bg-white/10 p-8 text-center text-sm text-indigo-200 backdrop-blur-sm">
            لا توجد فروع متاحة. تواصل مع مدير النظام.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {branches.map((branch) => {
              const loading = isPending && pendingId === branch.id;
              return (
                <button
                  key={branch.id}
                  type="button"
                  disabled={isPending}
                  onClick={() => { setPendingId(branch.id); selectBranch(branch.id); }}
                  className={cn(
                    "group relative flex cursor-pointer items-center gap-4 overflow-hidden rounded-3xl bg-white/10 p-5 text-right",
                    "ring-1 ring-white/20 backdrop-blur-md transition-all duration-200",
                    "hover:bg-white/20 hover:ring-2 hover:ring-indigo-400 hover:shadow-xl hover:shadow-indigo-900/40",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    loading && "ring-2 ring-indigo-400 bg-white/20"
                  )}
                >
                  {/* أيقونة الفرع */}
                  <span className={cn(
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-colors duration-200",
                    "bg-indigo-500/30 text-indigo-200 group-hover:bg-indigo-500 group-hover:text-white",
                    loading && "bg-indigo-500 text-white"
                  )}>
                    <Store className="h-6 w-6" aria-hidden="true" />
                  </span>

                  {/* معلومات الفرع */}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-extrabold text-white">
                      {branch.name}
                    </span>
                    {branch.code && (
                      <span className="flex items-center gap-1 text-xs text-indigo-300 mt-0.5">
                        <MapPin className="h-3 w-3" />
                        {branch.code}
                      </span>
                    )}
                  </span>

                  {/* سهم / spinner */}
                  {loading
                    ? <Loader2 className="h-5 w-5 shrink-0 animate-spin text-indigo-300" />
                    : <ChevronLeft className="h-5 w-5 shrink-0 text-indigo-400 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                  }

                  {/* shimmer عند الـ hover */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent transition-transform duration-500 group-hover:translate-x-full"
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-indigo-400/60">
          OpticFlow · نظام إدارة المحلات البصرية
        </p>
      </div>
    </div>
  );
}
