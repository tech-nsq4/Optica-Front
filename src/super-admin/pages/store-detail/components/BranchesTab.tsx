import { cn } from "@/shared/lib/utils";
import { useSubscriber } from "@/super-admin/hooks/useSubscribers";
import type { SubscriberBranch } from "@/super-admin/services/subscribers.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function BranchesTab({ subscriberId }: { subscriberId: number }) {
  const { data: subData, isLoading } = useSubscriber(subscriberId);
  const branches = subData?.data.subscriber.branches || [];

  const formatZatcaStatus = (status: string) => {
    const statuses: Record<string, { label: string; color: string }> = {
      'production': { label: 'إنتاج', color: 'bg-emerald-50 text-emerald-600' },
      'sandbox': { label: 'محاكاة', color: 'bg-indigo-50 text-indigo-500' },
      'not_linked': { label: 'غير مربوط', color: 'bg-slate-100 text-slate-500' },
    };
    return statuses[status] || { label: status, color: 'bg-slate-100 text-slate-500' };
  };

  if (isLoading) {
    return (
      <div className="card p-8 flex items-center justify-center" style={{ boxShadow: SHADOW }}>
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto mb-3" />
          <p className="text-sm text-slate-500">جارٍ التحميل...</p>
        </div>
      </div>
    );
  }

  if (branches.length === 0) {
    return (
      <div className="card p-8 text-center" style={{ boxShadow: SHADOW }}>
        <p className="text-sm text-slate-500">لا توجد فروع</p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden" style={{ boxShadow: SHADOW }}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-slate-50">
            {["الفرع", "الكود", "المدينة", "الهاتف", "زاتكا", "الحالة"].map(h => (
              <th key={h} className="border border-slate-200 px-4 py-3 text-right text-xs font-semibold text-slate-500">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {branches.map((b: SubscriberBranch) => {
            const zatcaConfig = formatZatcaStatus(b.zatca_status);
            
            return (
              <tr key={b.id} className="hover:bg-slate-50 transition">
                <td className="border border-slate-200 px-4 py-3 text-sm font-bold text-slate-800">{b.name}</td>
                <td className="border border-slate-200 px-4 py-3 text-sm font-mono text-slate-500">{b.code}</td>
                <td className="border border-slate-200 px-4 py-3 text-sm text-slate-600">{b.city}</td>
                <td className="border border-slate-200 px-4 py-3 text-sm text-slate-600 dir-ltr text-right">{b.phone}</td>
                <td className="border border-slate-200 px-4 py-3">
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold", zatcaConfig.color)}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                    {zatcaConfig.label}
                  </span>
                </td>
                <td className="border border-slate-200 px-4 py-3">
                  <span className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                    b.is_active 
                      ? "bg-emerald-50 text-emerald-600" 
                      : "bg-slate-100 text-slate-500"
                  )}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                    {b.is_active ? "نشط" : "معطّل"}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
