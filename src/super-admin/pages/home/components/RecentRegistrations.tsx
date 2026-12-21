import { cn } from "@/shared/lib/utils";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Subscriber } from "@/super-admin/services/subscribers.service";

interface Props {
  subscribers: Subscriber[];
}

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const statusConfig: Record<string, { label: string; bc: string; dot: string }> = {
  trial:     { label: "تجربة",  bc: "bg-sky-50 text-sky-700 ring-1 ring-sky-100",             dot: "bg-sky-500" },
  active:    { label: "نشط",    bc: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100", dot: "bg-emerald-500" },
  overdue:   { label: "متأخر",  bc: "bg-red-50 text-red-600 ring-1 ring-red-100",             dot: "bg-red-500" },
  suspended: { label: "موقوف", bc: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",      dot: "bg-slate-400" },
  cancelled: { label: "ملغي",  bc: "bg-slate-100 text-slate-400 ring-1 ring-slate-200",      dot: "bg-slate-300" },
};

function daysLabel(n: number) {
  if (n === 1) return "يوم";
  if (n === 2) return "يومين";
  if (n >= 3 && n <= 10) return `${n} أيام`;
  return `${n} يوم`;
}

function getStatusBadge(r: Subscriber) {
  const base = statusConfig[r.status] ?? statusConfig.suspended;

  if (r.status === "trial" && r.trial_days_remaining != null) {
    const days = Math.floor(r.trial_days_remaining);
    if (days > 0)        return { ...base, label: `تجربة · باقي ${daysLabel(days)}` };
    if (days === 0)      return { ...base, label: "تجربة · ينتهي اليوم" };
    return { ...base, label: "تجربة · منتهية", bc: "bg-red-50 text-red-600 ring-1 ring-red-100", dot: "bg-red-500" };
  }

  return base;
}

const avatarColors = [
  "from-indigo-400 to-indigo-600",
  "from-violet-400 to-violet-600",
  "from-emerald-400 to-emerald-600",
  "from-sky-400 to-sky-600",
  "from-orange-400 to-orange-500",
  "from-rose-400 to-rose-600",
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ar-SA", { day: "numeric", month: "short" });
}

export function RecentRegistrations({ subscribers }: Props) {
  const navigate = useNavigate();

  return (
    <div
      dir="rtl"
      className="flex flex-col rounded-2xl bg-white p-5 ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-800">آخر التسجيلات</h2>
        <button
          onClick={() => navigate("/stores")}
          className="flex cursor-pointer items-center gap-0.5 rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
        >
          عرض الكل
          <ChevronLeft className="h-3 w-3" />
        </button>
      </div>

      {subscribers.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">لا توجد تسجيلات بعد</p>
      ) : (
        <ul
          className="space-y-1 overflow-y-auto
            [&::-webkit-scrollbar]:w-1
            [&::-webkit-scrollbar-track]:bg-transparent
            [&::-webkit-scrollbar-thumb]:rounded-full
            [&::-webkit-scrollbar-thumb]:bg-slate-200"
          style={{ maxHeight: "320px" }}
        >
          {subscribers.map((r, i) => {
            const st = getStatusBadge(r);
            const av = avatarColors[i % avatarColors.length];
            const initials = r.name.split(" ").map((w) => w[0]).join("").slice(0, 2);

            return (
              <li
                key={r.id}
                onClick={() => navigate(`/stores/${r.id}`)}
                className="group flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-slate-50"
              >
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white shadow-sm",
                    av
                  )}
                >
                  {initials}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-700">{r.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {r.city} · {r.branches_count} فرع
                  </p>
                </div>

                <span className="w-16 shrink-0 text-center text-[11px] text-slate-400">
                  {formatDate(r.created_at)}
                </span>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold",
                    st.bc
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
                  {st.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
