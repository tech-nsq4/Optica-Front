import { useState } from "react";
import { Layers, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useUpdatePlan, useCreatePlan } from "@/super-admin/hooks/usePlans";
import type { Plan } from "@/super-admin/services/plans.service";
import { fromSAR, toSAR } from "@/shared/lib/format";
import { Button, Choice, ErrorText, Field, Modal, ModalFooter, inputCls } from "@/super-admin/components/ui";
import { FEATURES } from "./plan-features";

interface Props {
  plan: Plan | null; // null = إنشاء جديد
  onClose: () => void;
}

const intOrNull = (v: string) => (v.trim() === "" ? null : Number(v));
const isPosInt  = (n: number | null) => n === null || (Number.isInteger(n) && n >= 1);

function SwitchRow({ checked, onChange, title, sub }: { checked: boolean; onChange: (v: boolean) => void; title: string; sub: string }) {
  return (
    <button
      type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-right transition",
        checked ? "border-indigo-300 bg-indigo-50/60" : "border-slate-200 hover:bg-slate-50"
      )}
    >
      <span>
        <span className="block text-sm font-bold text-slate-700">{title}</span>
        <span className="block text-xs text-slate-400">{sub}</span>
      </span>
      <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-indigo-600" : "bg-slate-300")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "right-0.5" : "right-[1.375rem]")} />
      </span>
    </button>
  );
}

export function EditPlanModal({ plan, onClose }: Props) {
  const isNew = !plan;

  const [nameAr,   setNameAr]   = useState(plan?.name_ar ?? "");
  const [nameEn,   setNameEn]   = useState(plan?.name ?? "");
  const [price,    setPrice]    = useState(plan ? String(toSAR(plan.price)) : "");
  const [pricing,  setPricing]  = useState<"flat" | "per_branch">(plan?.pricing === "per_branch" ? "per_branch" : "flat");
  const [branches, setBranches] = useState(plan?.branch_limit != null ? String(plan.branch_limit) : "");
  const [users,    setUsers]    = useState(plan?.user_limit != null ? String(plan.user_limit) : "");
  const [sms,      setSms]      = useState(plan ? String(plan.sms_quota) : "0");
  const [feats,    setFeats]    = useState<Record<string, boolean>>(plan?.features ?? {});
  const [isPublic, setIsPublic] = useState(plan?.is_public ?? true);
  const [isActive, setIsActive] = useState(plan?.is_active ?? true);
  const [error,    setError]    = useState("");

  const update = useUpdatePlan();
  const create = useCreatePlan();
  const pending = update.isPending || create.isPending;

  function submit() {
    const p = Number(price);
    const b = intOrNull(branches);
    const u = intOrNull(users);
    const m = Number(sms || 0);

    if (!nameAr.trim())                           return setError("الاسم العربي مطلوب");
    if (price.trim() === "" || !Number.isFinite(p) || p < 0) return setError("السعر لازم يكون رقماً (0 = حسب العقد)");
    if (!isPosInt(b))                             return setError("حد الفروع رقم صحيح أكبر من صفر، أو اتركه فاضي");
    if (!isPosInt(u))                             return setError("حد المستخدمين رقم صحيح أكبر من صفر، أو اتركه فاضي");
    if (!Number.isInteger(m) || m < 0)            return setError("عدد الرسائل رقم صحيح");
    setError("");

    const body = {
      name:         nameEn.trim() || nameAr.trim(),
      name_ar:      nameAr.trim(),
      price:        fromSAR(p),
      pricing,
      branch_limit: b,
      user_limit:   u,
      sms_quota:    m,
      features:     feats,
      is_public:    isPublic,   // كانت بتتفرض true عند كل تعديل
      is_active:    isActive,   // وكانت بتفعّل الباقة المعطّلة بدون قصد
    };
    const handlers = {
      onSuccess: onClose,
      onError: (e: unknown) => setError(e instanceof Error ? e.message : "حدث خطأ"),
    };
    if (isNew) create.mutate(body, handlers);
    else update.mutate({ id: plan.id, body }, handlers);
  }

  const enabledCount = FEATURES.filter(f => feats[f.key]).length;

  return (
    <Modal
      size="lg" scroll icon={Layers} onClose={onClose}
      title={isNew ? "باقة جديدة" : `تعديل باقة ${plan.name_ar}`}
      subtitle="الأسعار والحدود والوحدات المتاحة"
    >
      <div className="space-y-6">
        {/* الأساسيات */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="الاسم بالعربي" required htmlFor="plan-name-ar">
            <input id="plan-name-ar" value={nameAr} onChange={e => setNameAr(e.target.value)} className={inputCls} />
          </Field>
          <Field label="الاسم بالإنجليزي" htmlFor="plan-name-en">
            <input id="plan-name-en" dir="ltr" value={nameEn} onChange={e => setNameEn(e.target.value)} className={cn(inputCls, "text-right")} />
          </Field>
          <Field label="السعر الشهري" required htmlFor="plan-price">
            <div dir="ltr" className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100">
              <input id="plan-price" inputMode="decimal" value={price}
                onChange={e => setPrice(e.target.value.replace(/[^\d.]/g, ""))}
                className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-right text-sm font-bold outline-none" />
              <span className="border-l border-slate-200 bg-slate-100 px-3 py-2.5 text-xs font-bold text-slate-500">ر.س</span>
            </div>
          </Field>
        </div>

        <Field label="طريقة التسعير">
          <Choice
            value={pricing} onChange={setPricing}
            options={[
              { id: "flat",       label: "للمحل",   hint: "سعر ثابت مهما كان عدد الفروع" },
              { id: "per_branch", label: "لكل فرع", hint: "السعر × عدد الفروع" },
            ]}
          />
        </Field>

        {/* الحدود */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="حد الفروع" htmlFor="plan-branches">
            <input id="plan-branches" dir="ltr" inputMode="numeric" placeholder="بلا حد" value={branches}
              onChange={e => setBranches(e.target.value.replace(/\D/g, ""))} className={cn(inputCls, "text-right")} />
          </Field>
          <Field label="حد المستخدمين" htmlFor="plan-users">
            <input id="plan-users" dir="ltr" inputMode="numeric" placeholder="بلا حد" value={users}
              onChange={e => setUsers(e.target.value.replace(/\D/g, ""))} className={cn(inputCls, "text-right")} />
          </Field>
          <Field label="رسائل شهرياً" htmlFor="plan-sms">
            <input id="plan-sms" dir="ltr" inputMode="numeric" value={sms}
              onChange={e => setSms(e.target.value.replace(/\D/g, ""))} className={cn(inputCls, "text-right")} />
          </Field>
        </div>

        {/* الوحدات */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">الوحدات المتاحة</span>
            <div className="flex items-center gap-3 text-xs">
              <span className="text-slate-400">{enabledCount} من {FEATURES.length}</span>
              <button type="button" className="cursor-pointer font-bold text-indigo-600 hover:underline"
                onClick={() => setFeats(Object.fromEntries(FEATURES.map(f => [f.key, true])))}>تحديد الكل</button>
              <button type="button" className="cursor-pointer font-bold text-slate-400 hover:underline"
                onClick={() => setFeats({})}>مسح</button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {FEATURES.map(f => {
              const on = !!feats[f.key];
              return (
                <button
                  key={f.key} type="button" aria-pressed={on}
                  onClick={() => setFeats(prev => ({ ...prev, [f.key]: !prev[f.key] }))}
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-right transition",
                    on ? "border-indigo-300 bg-indigo-50/60" : "border-slate-200 hover:bg-slate-50"
                  )}
                >
                  <span className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition",
                    on ? "border-indigo-600 bg-indigo-600" : "border-slate-300 bg-white"
                  )}>
                    {on && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                  </span>
                  <span className={cn("text-sm font-medium", on ? "text-indigo-700" : "text-slate-600")}>{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* الظهور */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <SwitchRow checked={isPublic} onChange={setIsPublic} title="ظاهرة للمشتركين الجدد" sub="تظهر في صفحة التسجيل" />
          <SwitchRow checked={isActive} onChange={setIsActive} title="الباقة مفعّلة" sub="تعطيلها يمنع الاشتراك فيها" />
        </div>

        <ErrorText>{error}</ErrorText>
      </div>

      <ModalFooter>
        <Button variant="primary" loading={pending} onClick={submit}>{isNew ? "إنشاء الباقة" : "حفظ التعديلات"}</Button>
        <Button onClick={onClose}>إلغاء</Button>
      </ModalFooter>
    </Modal>
  );
}