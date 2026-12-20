import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft, Check, Loader2, Eye, EyeOff, Store, UserRound, CreditCard, Settings2, Globe, ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { subscribersService } from "@/super-admin/services/subscribers.service";
import { usePlans } from "@/super-admin/hooks/usePlans";
import { useCities, useAreas } from "@/super-admin/hooks/useCities";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const cleanSlug = (v: string) =>
  v.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\-_]/g, "");

const fmtSAR = (n: number) => `${n.toLocaleString("en-US", { maximumFractionDigits: 2 })} ر.س`;

const fieldCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 placeholder:text-slate-300 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50";

// ─── Shared UI ────────────────────────────────────────────────────────────────

function Label({ children, required }: { children: ReactNode; required?: boolean }) {
  return (
    <label className="block text-right text-xs font-medium text-slate-500">
      {children} {required && <span className="text-red-400">*</span>}
    </label>
  );
}

function Input({ label, placeholder, value, onChange, required, dir = "rtl", prefix, hint }: {
  label: string; placeholder?: string; value: string;
  onChange: (v: string) => void; required?: boolean; dir?: string; prefix?: string; hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label required={required}>{label}</Label>
      {prefix ? (
        <div className="flex items-stretch overflow-hidden rounded-lg border border-slate-200 bg-white transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-50">
          <span className="flex shrink-0 items-center border-l border-slate-200 bg-slate-50 px-3 text-xs text-slate-400">{prefix}</span>
          <input dir="ltr" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
            className="flex-1 bg-transparent px-3 py-2.5 text-sm text-slate-700 outline-none" />
        </div>
      ) : (
        <input dir={dir} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className={cn(fieldCls, dir === "ltr" && "text-right")} />
      )}
      {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}

function SelectField({ label, value, onChange, options, placeholder, required, disabled }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string; required?: boolean; disabled?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label required={required}>{label}</Label>
      <div className="relative">
        <select dir="rtl" value={value} disabled={disabled} onChange={e => onChange(e.target.value)}
          className={cn(fieldCls, "cursor-pointer appearance-none disabled:cursor-not-allowed disabled:opacity-50")}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronLeft className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 -rotate-90 text-slate-400" />
      </div>
    </div>
  );
}

function PasswordInput({ label, placeholder, value, onChange, required }: {
  label: string; placeholder?: string; value: string;
  onChange: (v: string) => void; required?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1.5">
      <Label required={required}>{label}</Label>
      <div className="flex items-stretch overflow-hidden rounded-lg border border-slate-200 bg-white transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-50">
        <input
          dir="ltr" type={show ? "text" : "password"} value={value}
          onChange={e => onChange(e.target.value)} placeholder={placeholder ?? "••••••••"}
          className="flex-1 bg-transparent px-3 py-2.5 text-sm text-slate-700 outline-none"
        />
        <button type="button" onClick={() => setShow(v => !v)}
          aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          className="cursor-pointer px-3 text-slate-400 transition hover:text-slate-600">
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} onClick={() => onChange(!checked)}
      className="group flex cursor-pointer items-center gap-3 text-right">
      <span className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition",
        checked ? "border-indigo-500 bg-indigo-500" : "border-slate-300 bg-white group-hover:border-indigo-300"
      )}>
        {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
      </span>
      <span className="text-sm text-slate-600 transition group-hover:text-slate-800">{label}</span>
    </button>
  );
}

function Section({ icon: Icon, title, sub, children }: { icon: LucideIcon; title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5" style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Icon className="h-5 w-5" />
        </span>
        <div className="text-right">
          <h3 className="text-base font-bold text-slate-800">{title}</h3>
          {sub && <p className="mt-0.5 text-xs text-slate-400">{sub}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function SummaryRow({ k, v }: { k: string; v: string }) {
  const empty = v === "—";
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="shrink-0 text-xs font-medium text-slate-400">{k}</dt>
      <dd className={cn("truncate text-sm font-bold", empty ? "text-slate-300" : "text-slate-700")}>{v}</dd>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function AddStorePage() {
  const navigate = useNavigate();
  const qc       = useQueryClient();
  const { data: plansData } = usePlans();
  const plans = plansData?.data?.plans ?? [];

  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "", slug: "", commercialReg: "", taxNumber: "",
    ownerName: "", ownerPhone: "", ownerEmail: "",
    ownerPassword: "", ownerPasswordConfirm: "",
    plan_id: "", branches: "1", city_id: "", area_id: "",
    trialDays: "14", discount: "0", billing_period: "monthly",
    setupRoles: false, setupProducts: false, sendWelcome: false,
  });

  const { data: citiesData } = useCities();
  const cities = citiesData?.data?.cities ?? [];
  const { data: areasData }  = useAreas(Number(form.city_id));
  const areas  = form.city_id ? areasData?.data?.areas ?? [] : [];

  const { mutate, isPending } = useMutation({
    mutationFn: () => {
      const body: Record<string, unknown> = {
        name:                        form.name.trim(),
        slug:                        cleanSlug(form.slug),
        owner_name:                  form.ownerName.trim(),
        owner_phone:                 form.ownerPhone.trim(),
        owner_password:              form.ownerPassword,
        owner_password_confirmation: form.ownerPasswordConfirm,
        plan_id:        Number(form.plan_id),
        city_id:        Number(form.city_id),
        branch_count:   Math.max(1, Number(form.branches) || 1),
        trial_days:     Number(form.trialDays),
        discount_pct:   Number(form.discount) || 0,
        billing_period: form.billing_period,
        setup_roles:    form.setupRoles,
        setup_products: form.setupProducts,
        send_welcome:   form.sendWelcome,
      };
      if (form.ownerEmail.trim())                  body.owner_email = form.ownerEmail.trim();
      if (form.area_id)                            body.area_id     = Number(form.area_id);
      if (form.commercialReg.trim().length === 10) body.cr_number   = form.commercialReg.trim();
      if (form.taxNumber.trim().length === 15)     body.vat_number  = form.taxNumber.trim();
      return subscribersService.create(body);
    },
    onSuccess: res => {
      qc.invalidateQueries({ queryKey: ["super-admin", "subscribers"] });
      navigate(`/stores/${res.data.subscriber.id}`);
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "حدث خطأ، حاول مرة أخرى";
      // لو الـ slug مكرر نقترح slug جديد تلقائياً
      if (message.toLowerCase().includes("slug")) {
        const suffix = Math.floor(Math.random() * 900) + 100;
        setForm(f => ({ ...f, slug: `${cleanSlug(f.slug)}-${suffix}` }));
        setError(`الرابط "${form.slug}" محجوز، تم اقتراح رابط جديد. اضغط "إنشاء المحل" مرة أخرى.`);
      } else {
        setError(message);
      }
    },
  });

  const s = (k: keyof typeof form) => (v: string | boolean) => setForm(f => ({ ...f, [k]: v }));
  const str = (k: keyof typeof form) => s(k) as (v: string) => void;
  const bool = (k: keyof typeof form) => s(k) as (v: boolean) => void;

  function handleSubmit() {
    setError("");
    if (!form.name.trim())               return setError("الاسم التجاري مطلوب");
    if (!form.slug.trim())               return setError("رابط النظام مطلوب");
    if (!form.ownerName.trim())          return setError("اسم المالك مطلوب");
    if (!form.ownerPhone.trim())         return setError("جوال المالك مطلوب");
    if (!form.ownerPassword.trim())      return setError("كلمة المرور مطلوبة");
    if (form.ownerPassword.length < 8)   return setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
    if (form.ownerPassword !== form.ownerPasswordConfirm) return setError("كلمة المرور وتأكيدها غير متطابقين");
    if (!form.plan_id)                   return setError("يجب اختيار الباقة");
    if (!form.city_id)                   return setError("يجب اختيار المدينة");
    mutate();
  }

  // ─── Summary data ───────────────────────────────────────────────────────────
  const plan     = plans.find(p => String(p.id) === form.plan_id);
  const city     = cities.find(c => String(c.id) === form.city_id);
  const area     = areas.find(a => String(a.id) === form.area_id);
  const branches = Math.max(1, Number(form.branches) || 1);
  const discount = Math.min(100, Math.max(0, Number(form.discount) || 0));
  const slugPreview = cleanSlug(form.slug) || "shop-name";

  const estimate = useMemo(() => {
    if (!plan) return null;
    return (Number(plan.price) / 100) * branches * (1 - discount / 100);
  }, [plan, branches, discount]);

  const setupList = [
    form.setupRoles && "الأدوار الافتراضية",
    form.setupProducts && "كتالوج الأصناف",
    form.sendWelcome && "رسالة الترحيب",
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-6" dir="rtl">

      {/* Breadcrumb + Title */}
      <div className="space-y-1 rounded-2xl bg-white px-5 py-4"
        style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
        <nav aria-label="مسار التنقل" className="flex items-center gap-1.5 text-xs text-slate-400">
          <button type="button" onClick={() => navigate("/stores")} className="cursor-pointer transition hover:text-indigo-500">
            المحلات المشتركة
          </button>
          <ChevronLeft className="h-3 w-3" />
          <span className="text-slate-600">إضافة محل</span>
        </nav>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">إضافة محل يدوياً</h1>
          <p className="mt-1 text-sm text-slate-400">
            للعملاء الذين يتعاقدون مباشرة مع فريق المبيعات. المحلات الأخرى تسجّل بنفسها من صفحة التسجيل.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_320px]">

        {/* ───── النموذج ───── */}
        <div className="space-y-4">

          <Section icon={Store} title="المنشأة" sub="بيانات المحل الأساسية والعنوان">
            <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
              <Input label="الاسم التجاري" placeholder="اسم المحل" required value={form.name} onChange={str("name")} />
              <Input label="رابط النظام" placeholder="shop-name" required value={form.slug}
                onChange={v => s("slug")(cleanSlug(v))} prefix=".opticflow.sa" />
              <Input label="السجل التجاري (اختياري)" placeholder="1010xxxxxx" dir="ltr" hint="10 أرقام"
                value={form.commercialReg} onChange={v => s("commercialReg")(v.replace(/\D/g, "").slice(0, 10))} />
              <Input label="الرقم الضريبي (اختياري)" placeholder="3xxxxxxxxxxxxx3" dir="ltr" hint="15 رقماً"
                value={form.taxNumber} onChange={v => s("taxNumber")(v.replace(/\D/g, "").slice(0, 15))} />
              <SelectField label="المدينة" required value={form.city_id} placeholder="اختر المدينة"
                onChange={v => { s("city_id")(v); s("area_id")(""); }}
                options={cities.map(c => ({ value: String(c.id), label: c.name_ar }))} />
              <SelectField label="المنطقة" value={form.area_id}
                placeholder={!form.city_id ? "اختر المدينة أولاً" : areas.length ? "اختر المنطقة" : "لا توجد مناطق"}
                disabled={!form.city_id || areas.length === 0}
                onChange={str("area_id")}
                options={areas.map(a => ({ value: String(a.id), label: a.name_ar }))} />
            </div>
          </Section>

          <Section icon={UserRound} title="حساب المالك" sub="يدخل المالك بجواله وكلمة المرور التي تحددها له الآن.">
            <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
              <Input label="اسم المالك" required value={form.ownerName} onChange={str("ownerName")} />
              <Input label="جوال المالك" required placeholder="+966xxxxxxxxx" dir="ltr" value={form.ownerPhone} onChange={str("ownerPhone")} />
              <div className="sm:col-span-2">
                <Input label="البريد الإلكتروني (اختياري)" dir="ltr" placeholder="owner@example.com" value={form.ownerEmail} onChange={str("ownerEmail")} />
              </div>
              <PasswordInput label="كلمة المرور" required value={form.ownerPassword} onChange={str("ownerPassword")} />
              <PasswordInput label="تأكيد كلمة المرور" required value={form.ownerPasswordConfirm} onChange={str("ownerPasswordConfirm")} />
            </div>
          </Section>

          <Section icon={CreditCard} title="الاشتراك" sub="الباقة وعدد الفروع وشروط العقد">
            <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
              <SelectField label="الباقة" required value={form.plan_id} placeholder="اختر الباقة"
                onChange={str("plan_id")}
                options={plans.map(p => ({
                  value: String(p.id),
                  label: `${p.name_ar} · ${(Number(p.price) / 100).toLocaleString("en-US")} ر.س`,
                }))} />

              <Input label="عدد الفروع" dir="ltr" value={form.branches}
                onChange={v => s("branches")(v.replace(/\D/g, ""))} />

              <SelectField label="البداية" value={form.trialDays} onChange={str("trialDays")} options={[
                { value: "14", label: "تجربة 14 يوماً" },
                { value: "7",  label: "تجربة 7 أيام" },
                { value: "30", label: "تجربة 30 يوماً" },
                { value: "0",  label: "بدون تجربة" },
              ]} />

              <SelectField label="مدة العقد" value={form.billing_period} onChange={str("billing_period")} options={[
                { value: "monthly", label: "شهري" },
                { value: "yearly",  label: "سنوي" },
              ]} />

              <div className="space-y-1.5">
                <Label>خصم متفق عليه</Label>
                <div className="flex items-stretch overflow-hidden rounded-lg border border-slate-200 bg-white transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-50">
                  <span className="flex shrink-0 items-center border-l border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-500">%</span>
                  <input dir="ltr" inputMode="decimal" value={form.discount}
                    onChange={e => s("discount")(e.target.value.replace(/[^\d.]/g, ""))}
                    className="flex-1 bg-transparent px-3 py-2.5 text-sm text-slate-700 outline-none" />
                </div>
              </div>
            </div>
          </Section>

          <Section icon={Settings2} title="الإعداد الأولي" sub="خيارات اختيارية تجهّز الحساب للمالك">
            <div className="space-y-3.5">
              <Checkbox checked={form.setupRoles}    onChange={bool("setupRoles")}    label="إنشاء الأدوار الافتراضية (مدير فرع، كاشير، أخصائي، محاسب)" />
              <Checkbox checked={form.setupProducts} onChange={bool("setupProducts")} label="تحميل كتالوج الأصناف النموذجي (إطارات ومعدسات شائعة)" />
              <Checkbox checked={form.sendWelcome}   onChange={bool("sendWelcome")}   label="إرسال رسالة ترحيب وروابط الدخول للمالك" />
            </div>
          </Section>
        </div>

        {/* ───── كارد الملخص ───── */}
        <aside className="lg:sticky lg:top-6">
          <div className="overflow-hidden rounded-2xl bg-white" style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
            <div className="bg-gradient-to-l from-indigo-600 to-violet-600 p-5 text-white">
              <p className="text-xs font-medium text-indigo-100">ملخص المحل الجديد</p>
              <p className="mt-1 truncate text-lg font-bold">{form.name.trim() || "اسم المحل"}</p>
              <p dir="ltr" className="mt-1 flex items-center gap-1.5 text-xs text-indigo-100">
                <Globe className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{slugPreview}.opticflow.sa</span>
              </p>
            </div>

            <dl className="divide-y divide-slate-100 px-5">
              <SummaryRow k="المالك"   v={form.ownerName.trim() || "—"} />
              <SummaryRow k="الجوال"   v={form.ownerPhone.trim() || "—"} />
              <SummaryRow k="المدينة"  v={city ? (area ? `${city.name_ar} - ${area.name_ar}` : city.name_ar) : "—"} />
              <SummaryRow k="الباقة"   v={plan?.name_ar ?? "—"} />
              <SummaryRow k="الفروع"   v={String(branches)} />
              <SummaryRow k="البداية"  v={form.trialDays === "0" ? "بدون تجربة" : `تجربة ${form.trialDays} يوماً`} />
              <SummaryRow k="الخصم"    v={discount > 0 ? `${discount}%` : "—"} />
              <SummaryRow k="العقد"    v={form.billing_period === "monthly" ? "شهري" : "سنوي"} />
            </dl>

            {setupList.length > 0 && (
              <div className="mx-5 mb-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                {setupList.map(t => (
                  <span key={t} className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-600">{t}</span>
                ))}
              </div>
            )}

            <div className="mx-5 mb-4 mt-2 rounded-xl bg-slate-50 p-3.5">
              <p className="text-[11px] text-slate-400">
                التقدير {form.billing_period === "monthly" ? "الشهري" : "الشهري (عقد سنوي)"} بعد التجربة
              </p>
              <p className="mt-0.5 text-2xl font-bold text-slate-800">
                {estimate == null ? "—" : fmtSAR(estimate)}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                <ShieldCheck className="h-3 w-3" />
                تقدير فقط — القيمة النهائية يحسبها النظام
              </p>
            </div>

            <div className="space-y-3 border-t border-slate-100 p-5">
              {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-right text-sm leading-6 text-red-600">{error}</p>
              )}
              <button
                type="button" onClick={handleSubmit} disabled={isPending}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isPending ? (<><Loader2 className="h-4 w-4 animate-spin" />جارٍ الإنشاء...</>) : "إنشاء المحل"}
              </button>
              <button
                type="button" onClick={() => navigate("/stores")}
                className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 active:scale-95"
              >
                إلغاء
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}