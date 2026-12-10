import { useState } from "react";
import { X, ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useUpdatePlan, useCreatePlan } from "@/super-admin/hooks/usePlans";
import type { Plan } from "@/super-admin/services/plans.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const featuresList = [
  { key: "pos",          label: "البيع والعملاء" },
  { key: "prescriptions",label: "الوصفات" },
  { key: "zatca",        label: "زاتكا" },
  { key: "whatsapp",     label: "واتساب" },
  { key: "lab_orders",   label: "طلبات المعمل" },
  { key: "insurance",    label: "التأمين" },
  { key: "appointments", label: "المواعيد" },
  { key: "transfers",    label: "التحويلات" },
  { key: "custom_roles", label: "الأدوار المخصصة" },
  { key: "nphies",       label: "ربط نفيس" },
  { key: "api",          label: "API" },
  { key: "accounting",   label: "ربط المحاسبة" },
];

interface Props {
  plan: Plan | null; // null = إنشاء جديد
  onClose: () => void;
}

export function EditPlanModal({ plan, onClose }: Props) {
  const isNew = !plan;

  const [nameAr,    setNameAr]    = useState(plan?.name_ar    ?? "");
  const [nameEn,    setNameEn]    = useState(plan?.name       ?? "");
  const [price,     setPrice]     = useState(plan ? String(plan.price / 100) : "");
  const [pricing,   setPricing]   = useState(plan?.pricing    ?? "flat");
  const [branches,  setBranches]  = useState(plan?.branch_limit != null ? String(plan.branch_limit) : "");
  const [users,     setUsers]     = useState(plan?.user_limit  != null ? String(plan.user_limit)  : "");
  const [sms,       setSms]       = useState(plan ? String(plan.sms_quota) : "");
  const [feats,     setFeats]     = useState<Record<string, boolean>>(
    plan?.features as Record<string, boolean> ?? {}
  );
  const [error, setError] = useState("");

  const updatePlan = useUpdatePlan();
  const createPlan = useCreatePlan();
  const isPending  = updatePlan.isPending || createPlan.isPending;

  function handleSave() {
    setError("");
    if (!nameAr.trim()) return setError("الاسم العربي مطلوب");
    if (!price.trim())  return setError("السعر مطلوب");

    const body = {
      name:         nameEn || nameAr,
      name_ar:      nameAr,
      price:        Math.round(Number(price) * 100),
      pricing,
      branch_limit: branches ? Number(branches) : null,
      user_limit:   users    ? Number(users)    : null,
      sms_quota:    Number(sms) || 0,
      features:     feats,
      is_public:    true,
      is_active:    true,
    };

    if (isNew) {
      createPlan.mutate(body, {
        onSuccess: onClose,
        onError: (err) => setError(err instanceof Error ? err.message : "حدث خطأ"),
      });
    } else {
      updatePlan.mutate({ id: plan.id, body }, {
        onSuccess: onClose,
        onError: (err) => setError(err instanceof Error ? err.message : "حدث خطأ"),
      });
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl rounded-2xl bg-white" dir="rtl" style={{ boxShadow: SHADOW }}>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-bold text-slate-800">
            {isNew ? "باقة جديدة" : `تعديل باقة ${plan.name_ar}`}
          </h3>
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Row 1 — الاسم والسعر */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">الاسم بالعربي</label>
              <input dir="rtl" value={nameAr} onChange={e => setNameAr(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">الاسم بالإنجليزي</label>
              <input dir="ltr" value={nameEn} onChange={e => setNameEn(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">السعر (ر.س)</label>
              <div className="flex items-stretch rounded-lg border border-slate-200 overflow-hidden focus-within:border-indigo-400 transition">
                <input dir="ltr" value={price} onChange={e => setPrice(e.target.value)}
                  className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
                <span className="flex items-center px-3 text-xs text-slate-400 bg-slate-50 border-r border-slate-200 shrink-0">ر.س</span>
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-4 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">التسعير</label>
              <div className="relative">
                <select dir="rtl" value={pricing} onChange={e => setPricing(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition cursor-pointer">
                  <option value="flat">للمحل</option>
                  <option value="per_branch">/ فرع</option>
                </select>
                <ChevronDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">حد الفروع</label>
              <input dir="ltr" placeholder="بلا حد" value={branches} onChange={e => setBranches(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">حد المستخدمين</label>
              <input dir="ltr" placeholder="بلا حد" value={users} onChange={e => setUsers(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">رسائل شهرياً</label>
              <input dir="ltr" value={sms} onChange={e => setSms(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
          </div>

          {/* Features */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-2">الوحدات المتاحة</label>
            <div className="grid grid-cols-3 gap-2">
              {featuresList.map(f => (
                <button key={f.key} type="button"
                  onClick={() => setFeats(prev => ({ ...prev, [f.key]: !prev[f.key] }))}
                  className="flex items-center gap-2 cursor-pointer group">
                  <span className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition",
                    feats[f.key] ? "border-indigo-500 bg-indigo-500" : "border-slate-300 group-hover:border-indigo-300"
                  )}>
                    {feats[f.key] && <span className="text-white text-xs font-bold">✓</span>}
                  </span>
                  <span className="text-sm text-slate-600">{f.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600 text-right">{error}</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <button onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
            إلغاء
          </button>
          <button onClick={handleSave} disabled={isPending}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-70">
            {isPending ? <><Loader2 className="h-4 w-4 animate-spin" />جارٍ الحفظ...</> : "حفظ"}
          </button>
        </div>
      </div>
    </div>
  );
}
