import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, MapPin, Phone, SearchX } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { toSAR } from "@/shared/lib/format";
import type { Subscriber } from "@/super-admin/services/subscribers.service";

interface Props {
  subscribers: Subscriber[];
  usersMap: Record<number, number>;
  total: number;
  page: number;
  lastPage: number;
  perPage: number;
  fetching?: boolean;
  onPageChange: (p: number) => void;
}

const statusConfig: Record<string, { label: string; pill: string; dot: string }> = {
  active:    { label: "نشط",   pill: "bg-emerald-50 text-emerald-700 ring-emerald-100", dot: "bg-emerald-500" },
  trial:     { label: "تجربة", pill: "bg-sky-50 text-sky-700 ring-sky-100",             dot: "bg-sky-500" },
  overdue:   { label: "متأخر", pill: "bg-red-50 text-red-600 ring-red-100",             dot: "bg-red-500" },
  suspended: { label: "موقوف", pill: "bg-slate-100 text-slate-600 ring-slate-200",      dot: "bg-slate-400" },
  cancelled: { label: "ملغي",  pill: "bg-slate-100 text-slate-400 ring-slate-200",      dot: "bg-slate-300" },
};

const planTint: Record<string, string> = {
  basic:        "bg-slate-100 text-slate-600",
  professional: "bg-indigo-50 text-indigo-600",
  enterprise:   "bg-violet-50 text-violet-600",
};

const avatarTints = [
  "from-indigo-500 to-violet-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-sky-500 to-blue-500",
  "from-rose-500 to-pink-500",
];

function daysLabel(n: number) {
  const d = Math.floor(Math.abs(n));
  if (d === 1) return "يوم";
  if (d === 2) return "يومين";
  if (d >= 3 && d <= 10) return `${d} أيام`;
  return `${d} يوم`;
}

function statusBadge(s: Subscriber) {
  const base = statusConfig[s.status] ?? statusConfig.suspended;
  let label = base.label;
  if (s.status === "trial" && s.trial_days_remaining != null) {
    const days = Math.floor(s.trial_days_remaining);
    if (days > 0)        label = `تجربة · باقي ${daysLabel(days)}`;
    else if (days === 0) label = "تجربة · ينتهي اليوم";
    else                 label = "تجربة · منتهية";
  } else if (s.status === "overdue" && s.past_due_days) {
    label = `متأخر ${daysLabel(s.past_due_days)}`;
  }
  return { ...base, label };
}

export function StoresTable({ subscribers, usersMap, page, lastPage, fetching, onPageChange }: Props) {
  const navigate = useNavigate();
  const pageMRR = subscribers.reduce((a, s) => a + toSAR(s.subscription?.monthly_amount ?? 0), 0);

  const headers = ["المحل", "المالك", "الباقة", "الفروع", "المستخدمون", "فواتير الشهر", "الاشتراك الشهري", "زاتكا", "الحالة"];

  return (
    <div
      className={cn("overflow-hidden rounded-2xl bg-white transition-opacity", fetching && "opacity-70")}
      style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px]">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              {headers.map((h, i) => (
                <th key={h} className={cn("px-4 py-3.5 text-xs font-bold text-slate-500", i < 3 ? "text-right" : "text-center")}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {subscribers.map(s => {
              const st = statusBadge(s);
              const linked = s.zatca?.linked_branches ?? 0;
              const totalB = s.zatca?.total_branches ?? 0;
              const zatcaOk = totalB > 0 && linked === totalB;
              const zatcaPct = totalB > 0 ? Math.round((linked / totalB) * 100) : 0;
              const initial = s.name?.trim().charAt(0) ?? "?";
              const tint = avatarTints[s.id % avatarTints.length];

              return (
                <tr
                  key={s.id}
                  onClick={() => navigate(`/stores/${s.id}`)}
                  className="group cursor-pointer transition hover:bg-indigo-50/40"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-base font-extrabold text-white shadow-sm", tint)}>
                        {initial}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-800 transition group-hover:text-indigo-600">{s.name}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                          <span className="font-mono">{s.slug}</span>
                          {s.city && (<><span>•</span><MapPin className="h-3 w-3" />{s.city}</>)}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="text-sm font-medium text-slate-700">{s.owner?.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                      <Phone className="h-3 w-3 shrink-0" />
                      <bdi dir="ltr" className="font-mono">{s.owner?.phone}</bdi>
                    </p>
                  </td>

                  <td className="px-4 py-3.5">
                    <span className={cn("rounded-lg px-2.5 py-1 text-xs font-bold", planTint[s.plan?.slug] ?? "bg-slate-100 text-slate-600")}>
                      {s.plan?.name_ar ?? "—"}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-center text-sm font-semibold text-slate-600">{s.branches_count}</td>
                  <td className="px-4 py-3.5 text-center text-sm font-semibold text-slate-600">
                    {usersMap[s.id] ?? s.users_count}
                  </td>
                  <td className="px-4 py-3.5 text-center text-sm font-semibold text-slate-600">
                    {(s.invoices_this_month ?? 0).toLocaleString("en-US")}
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    {s.subscription?.monthly_amount ? (
                      <span className="text-sm font-extrabold text-slate-800">
                        {toSAR(s.subscription.monthly_amount).toLocaleString("en-US")}
                        <span className="mr-1 text-[10px] font-medium text-slate-400">ر.س</span>
                      </span>
                    ) : (
                      <span className="text-sm text-slate-300">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="mx-auto w-20">
                      <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                        <span className={zatcaOk ? "text-emerald-600" : "text-orange-500"}>{linked}/{totalB}</span>
                        <span className="font-medium text-slate-300">{zatcaPct}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={cn("h-full rounded-full transition-all", zatcaOk ? "bg-emerald-400" : "bg-orange-400")}
                          style={{ width: `${zatcaPct}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold ring-1", st.pill)}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
                      {st.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {subscribers.length === 0 && (
        <div className="flex flex-col items-center py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-300">
            <SearchX className="h-7 w-7" />
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-600">لا توجد نتائج</p>
          <p className="mt-1 text-xs text-slate-400">جرّب تغيير البحث أو الفلاتر.</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5">
        <div className="flex items-center gap-1">
          <PagerBtn disabled={page <= 1} onClick={() => onPageChange(page - 1)} label="السابق">
            <ChevronRight className="h-4 w-4" />
          </PagerBtn>

          {Array.from({ length: lastPage }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={cn(
                "flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-bold transition",
                p === page
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                  : "border border-slate-200 bg-white text-slate-500 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
              )}
            >
              {p}
            </button>
          ))}

          <PagerBtn disabled={page >= lastPage} onClick={() => onPageChange(page + 1)} label="التالي">
            <ChevronLeft className="h-4 w-4" />
          </PagerBtn>
        </div>

        <span className="text-xs font-semibold text-slate-500">
          إيراد هذه الصفحة: <span className="font-bold text-indigo-600">{pageMRR.toLocaleString("en-US")} ر.س</span>
        </span>
      </div>
    </div>
  );
}

function PagerBtn({ children, disabled, onClick, label }: { children: React.ReactNode; disabled: boolean; onClick: () => void; label: string }) {
  return (
    <button
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}