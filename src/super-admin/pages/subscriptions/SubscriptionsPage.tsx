import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import { SubsHeader }  from "./components/SubsHeader";
import { InvoicesTab } from "./components/InvoicesTab";
import { FailedTab }   from "./components/FailedTab";
import { CouponsTab }  from "./components/CouponsTab";
import { useBillingSummary } from "@/super-admin/hooks/useBilling";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function SubscriptionsPage() {
  const [tab, setTab] = useState("invoices");
  const { data }      = useBillingSummary();
  const failedCount   = data?.data.failed_payments_count ?? 0;

  const tabs = [
    { key: "invoices", label: "فواتير الاشتراك",    badge: 0 },
    { key: "failed",   label: "المدفوعات الفاشلة",  badge: failedCount },
    { key: "coupons",  label: "الكوبونات",           badge: 0 },
  ];

  return (
    <div className="p-5 max-w-7xl mx-auto space-y-4" dir="rtl">
      <SubsHeader />

      {/* Tabs */}
      <div className="rounded-2xl bg-white px-5 pt-2" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center gap-1 border-b border-slate-200">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition cursor-pointer -mb-px",
                tab === t.key ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-700"
              )}>
              {t.label}
              {t.badge > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {tab === "invoices" && <InvoicesTab />}
      {tab === "failed"   && <FailedTab />}
      {tab === "coupons"  && <CouponsTab />}
    </div>
  );
}
