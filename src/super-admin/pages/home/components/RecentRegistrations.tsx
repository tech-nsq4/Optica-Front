import { cn } from "@/shared/lib/utils";
import { useNavigate } from "react-router-dom";
import type { RecentSubscriber } from "@/super-admin/services/dashboard.service";

interface Props {
  subscribers: RecentSubscriber[];
}

const statusConfig = {
  trial:     { label: "تجربة",  bc: "bg-slate-100 text-slate-500",    dot: "bg-indigo-400" },
  active:    { label: "نشط",    bc: "bg-emerald-50 text-emerald-600", dot: "bg-emerald-400" },
  suspended: { label: "موقوف", bc: "bg-orange-50 text-orange-500",   dot: "bg-orange-400" },
  cancelled: { label: "ملغي",  bc: "bg-red-50 text-red-500",         dot: "bg-red-400" },
};

const avatarColors = [
  "bg-indigo-100 text-indigo-600",
  "bg-violet-100 text-violet-600",
  "bg-emerald-100 text-emerald-600",
  "bg-sky-100 text-sky-600",
  "bg-orange-100 text-orange-600",
  "bg-rose-100 text-rose-600",
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ar-SA", { day: "numeric", month: "short" });
}

export function RecentRegistrations({ subscribers }: Props) {
  const navigate = useNavigate();

  return (
    <div className="card p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <span
          onClick={() => navigate("/stores")}
          className="text-xs font-medium text-slate-400 hover:text-indigo-500 cursor-pointer transition-colors"
        >
          الكل
        </span>
        <h2 className="text-sm font-bold text-slate-700">آخر التسجيلات</h2>
      </div>

      {subscribers.length === 0 ? (
        <p className="text-center text-sm text-slate-400 py-8">لا توجد تسجيلات بعد</p>
      ) : (
        <ul
          className="divide-y divide-slate-100 overflow-y-auto
            [&::-webkit-scrollbar]:w-1
            [&::-webkit-scrollbar-track]:bg-transparent
            [&::-webkit-scrollbar-thumb]:rounded-full
            [&::-webkit-scrollbar-thumb]:bg-slate-200"
          style={{ maxHeight: "320px" }}
        >
          {subscribers.map((r, i) => {
            const cfg = statusConfig[r.status] ?? statusConfig.trial;
            const av  = avatarColors[i % avatarColors.length];
            const initials = r.name.split(" ").map((w) => w[0]).join("").slice(0, 2);
            
            let badge = cfg.label;
            if (r.status === "trial" && r.trial_days_remaining != null) {
              const days = Math.floor(Math.abs(r.trial_days_remaining));
              badge = days > 0 
                ? `تجربة · ${days} ${days === 1 ? 'يوم' : days === 2 ? 'يومين' : 'أيام'}`
                : 'تجربة · 0 أيام';
            }

            return (
              <li
                key={r.id}
                onClick={() => navigate(`/stores/${r.id}`)}
                className="flex items-center gap-3 py-3 hover:bg-slate-50 rounded-lg px-2 transition cursor-pointer"
              >
                <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold", av)}>
                  {initials}
                </div>
                <div className="flex-1 text-right">
                  <p className="text-sm font-semibold text-slate-700">{r.name}</p>
                  <p className="text-[11px] text-slate-400">{r.city} · {r.branches_count} فرع</p>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0 w-20 text-center">{formatDate(r.created_at)}</span>
                <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shrink-0", cfg.bc)}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
                  {badge}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
