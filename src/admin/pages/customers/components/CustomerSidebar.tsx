import { ShieldCheck, ShieldAlert } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW, type Customer } from "../customersData";

// ─── Info row ─────────────────────────────────────────────────────────────────

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
      <div className="text-sm text-slate-700">{value}</div>
      <span className="text-xs text-slate-400 shrink-0 mr-4">{label}</span>
    </div>
  );
}

// ─── Insurance status badge ───────────────────────────────────────────────────

function InsuranceStatusBadge({ status }: { status: string }) {
  if (status === "ساري") return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
      <ShieldCheck className="h-3 w-3" />ساري
    </span>
  );
  if (status === "منتهية") return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600 border border-rose-200">
      <ShieldAlert className="h-3 w-3" />منتهية
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-500 border border-slate-200">
      لا يوجد
    </span>
  );
}

const INS_COLOR: Record<string, string> = {
  "بويا العربية":  "text-emerald-700",
  "التعاونية":     "text-blue-700",
  "ميدغلف":        "text-orange-700",
  "تأمين الراجحي":"text-violet-700",
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function CustomerSidebar({ customer }: { customer: Customer }) {
  const maskedId = customer.idNumber
    ? customer.idNumber[0] + "••••••••" + customer.idNumber.slice(-2)
    : "—";

  return (
    <div className="flex flex-col gap-4">

      {/* البيانات */}
      <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
        <h3 className="text-sm font-bold text-slate-700 mb-3 text-right">البيانات</h3>
        <div className="divide-y divide-slate-50">
          <InfoRow label="الجوال"
            value={<span className="font-mono text-xs text-slate-700" dir="ltr">{customer.phone}</span>} />
          <InfoRow label="الهوية"
            value={<span className="font-mono text-xs text-slate-500" dir="ltr">{maskedId}</span>} />
          <InfoRow label="تاريخ الميلاد"
            value={<span className="text-xs text-slate-700">{customer.dob ?? "—"}</span>} />
          <InfoRow label="الجنس"
            value={<span className="text-xs text-slate-700">{customer.gender ?? "—"}</span>} />
          <InfoRow label="قناة التواصل"
            value={
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {customer.contactChannel}
              </span>
            } />
        </div>
      </div>

      {/* التأمين */}
      <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center justify-between mb-3">
          <InsuranceStatusBadge status={customer.insurance?.status ?? "لا يوجد"} />
          <h3 className="text-sm font-bold text-slate-700">التأمين</h3>
        </div>

        {customer.insurance ? (
          <>
            <div className="divide-y divide-slate-50">
              <InfoRow label="الشركة"
                value={
                  <span className={cn("text-xs font-semibold", INS_COLOR[customer.insurance.company] ?? "text-slate-700")}>
                    {customer.insurance.company}
                  </span>
                } />
              <InfoRow label="رقم الوثيقة"
                value={<span className="font-mono text-xs text-slate-700" dir="ltr">{customer.insurance.policyNo}</span>} />
              <InfoRow label="رقم العضوية"
                value={<span className="font-mono text-xs text-slate-700" dir="ltr">{customer.insurance.memberNo}</span>} />
              <InfoRow label="الفئة"
                value={<span className="text-xs font-bold text-slate-700">{customer.insurance.tier}</span>} />
              <InfoRow label="سقف النظارات"
                value={<span className="text-xs text-slate-700">{customer.insurance.ceiling.toLocaleString()} ر.س/سنة</span>} />
              <InfoRow label="المستخدم هذا العام"
                value={
                  <div className="text-left">
                    <span className="text-xs font-semibold text-slate-700">
                      {customer.insurance.usedThisYear.toLocaleString()} ر.س
                    </span>
                    <div className="mt-1 h-1.5 w-24 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-emerald-400 transition-all"
                        style={{ width: `${Math.min(100, (customer.insurance.usedThisYear / customer.insurance.ceiling) * 100)}%` }}
                      />
                    </div>
                  </div>
                } />
              <InfoRow label="تنتهي"
                value={
                  <span className={cn("text-xs font-semibold",
                    customer.insurance.status === "منتهية" ? "text-rose-600" : "text-slate-700"
                  )}>
                    {customer.insurance.expiryDate}
                  </span>
                } />
            </div>
            <button className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
              التحقق من الأهلية
            </button>
          </>
        ) : (
          <p className="text-xs text-slate-400 text-right">لا يوجد تأمين مسجّل</p>
        )}
      </div>

      {/* الموافقات */}
      <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
        <h3 className="text-sm font-bold text-slate-700 mb-3 text-right">الموافقات</h3>
        <div className="space-y-2.5">
          {[
            { checked: customer.consentExam,      label: "حفظ بيانات الفحص" },
            { checked: customer.consentMarketing, label: "التذكيرات والعروض" },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-3">
              <div className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded border-2",
                item.checked ? "border-indigo-600 bg-indigo-600" : "border-slate-200 bg-white"
              )}>
                {item.checked && <span className="text-white text-[8px] font-bold">✓</span>}
              </div>
              <span className="text-xs text-slate-600">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
