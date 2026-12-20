import { Building2, ShieldCheck, Phone, MapPin } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useSubscriber } from "@/super-admin/hooks/useSubscribers";
import { Card, Ltr } from "./ui";

const ZATCA: Record<string, { label: string; pill: string }> = {
  production: { label: "إنتاج",     pill: "bg-emerald-50 text-emerald-700 ring-emerald-100" },
  sandbox:    { label: "محاكاة",    pill: "bg-sky-50 text-sky-700 ring-sky-100" },
  not_linked: { label: "غير مربوط", pill: "bg-slate-100 text-slate-500 ring-slate-200" },
};

function Pill({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ring-1", className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {children}
    </span>
  );
}

export function BranchesTab({ subscriberId }: { subscriberId: number }) {
  const { data, isLoading, isError } = useSubscriber(subscriberId);
  const s = data?.data.subscriber;
  const branches = s?.branches ?? [];

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex items-center gap-4 border-b border-slate-50 px-5 py-4">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-3 w-40 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </Card>
    );
  }
  if (isError || !s) return <Card className="p-10 text-center text-sm text-red-500">تعذّر تحميل الفروع</Card>;

  const linked = s.zatca?.linked_branches ?? 0;
  const total  = s.zatca?.total_branches ?? branches.length;
  const pct    = total > 0 ? Math.round((linked / total) * 100) : 0;
  const active = branches.filter(b => b.is_active).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Building2 className="h-5 w-5" /></span>
          <div>
            <p className="text-xs text-slate-400">إجمالي الفروع</p>
            <p className="text-xl font-extrabold text-slate-800">{branches.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Building2 className="h-5 w-5" /></span>
          <div>
            <p className="text-xs text-slate-400">الفروع النشطة</p>
            <p className="text-xl font-extrabold text-slate-800">{active}</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs text-slate-400"><ShieldCheck className="h-4 w-4" />الربط مع زاتكا</span>
            <span className={cn("text-sm font-extrabold", total > 0 && linked === total ? "text-emerald-600" : "text-orange-500")}>
              {linked}/{total}
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={cn("h-full rounded-full transition-all", total > 0 && linked === total ? "bg-emerald-400" : "bg-orange-400")}
              style={{ width: `${pct}%` }}
            />
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        {branches.length === 0 ? (
          <p className="py-14 text-center text-sm text-slate-400">لا توجد فروع</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  {["الفرع", "الكود", "المدينة", "الهاتف", "زاتكا", "الحالة"].map((h, i) => (
                    <th key={h} className={cn("px-4 py-3.5 text-xs font-bold text-slate-500", i < 4 ? "text-right" : "text-center")}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {branches.map(b => {
                  const z = ZATCA[b.zatca_status] ?? { label: b.zatca_status || "—", pill: "bg-slate-100 text-slate-500 ring-slate-200" };
                  return (
                    <tr key={b.id} className="transition hover:bg-indigo-50/40">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Building2 className="h-4 w-4" /></span>
                          <span className="text-sm font-bold text-slate-800">{b.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate-500"><Ltr>{b.code}</Ltr></td>
                      <td className="px-4 py-3.5 text-sm text-slate-600">
                        {b.city ? <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-slate-300" />{b.city}</span> : "—"}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate-600">
                        {b.phone ? <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5 text-slate-300" /><Ltr>{b.phone}</Ltr></span> : "—"}
                      </td>
                      <td className="px-4 py-3.5 text-center"><Pill className={z.pill}>{z.label}</Pill></td>
                      <td className="px-4 py-3.5 text-center">
                        <Pill className={b.is_active ? "bg-emerald-50 text-emerald-700 ring-emerald-100" : "bg-slate-100 text-slate-500 ring-slate-200"}>
                          {b.is_active ? "نشط" : "معطّل"}
                        </Pill>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}