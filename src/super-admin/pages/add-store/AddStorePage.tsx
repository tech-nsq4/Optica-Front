import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, Check, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { subscribersService } from "@/super-admin/services/subscribers.service";
import { usePlans } from "@/super-admin/hooks/usePlans";
import { useCities, useAreas } from "@/super-admin/hooks/useCities";

// ─── Shared UI ────────────────────────────────────────────────────────────────

function Input({ label, placeholder, value, onChange, required, dir = "rtl", prefix }: {
  label: string; placeholder?: string; value: string;
  onChange: (v: string) => void; required?: boolean; dir?: string; prefix?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-slate-500 text-right">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {prefix ? (
        <div className="flex items-stretch rounded-lg border border-slate-200 bg-white overflow-hidden focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-50 transition">
          <span className="flex items-center px-3 text-xs text-slate-400 bg-slate-50 border-l border-slate-200 shrink-0">{prefix}</span>
          <input dir="ltr" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
            className="flex-1 px-3 py-2.5 text-sm text-slate-700 outline-none bg-transparent" />
        </div>
      ) : (
        <input dir={dir} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 placeholder:text-slate-300 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition" />
      )}
    </div>
  );
}

function SelectField({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-slate-500 text-right">{label}</label>
      <div className="relative">
        <select dir="rtl" value={value} onChange={e => onChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition cursor-pointer">
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronLeft className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 -rotate-90 text-slate-400" />
      </div>
    </div>
  );
}

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-right cursor-pointer group">
      <span className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition",
        checked ? "border-indigo-500 bg-indigo-500" : "border-slate-300 bg-white group-hover:border-indigo-300"
      )}>
        {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
      </span>
      <span className="text-sm text-slate-600 group-hover:text-slate-800 transition">{label}</span>
    </button>
  );
}

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="card overflow-hidden">
      <div className="flex">
        <div className="w-52 shrink-0 border-l border-slate-100 bg-slate-50 p-5 text-right">
          <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          {sub && <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{sub}</p>}
        </div>
        <div className="flex-1 p-5">{children}</div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function AddStorePage() {
  const navigate = useNavigate();
  const qc       = useQueryClient();
  const { data: plansData } = usePlans();
  const plans = plansData?.data.plans ?? [];

  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "", slug: "", commercialReg: "", taxNumber: "",
    ownerName: "", ownerPhone: "", ownerEmail: "",
    plan_id: "", branches: "1", city_id: "", area_id: "",
    trialDays: "14", discount: "0", billing_period: "monthly",
    setupRoles: false, setupProducts: false, sendWelcome: false,
  });

  const { data: citiesData } = useCities();
  const cities = citiesData?.data.cities ?? [];
  const { data: areasData }  = useAreas(Number(form.city_id));
  const areas  = areasData?.data.areas ?? [];

  const { mutate, isPending } = useMutation({
    mutationFn: () => {
      const cleanSlug = form.slug.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\-_]/g, "");
      const body: Record<string, unknown> = {
        name:           form.name,
        slug:           cleanSlug,
        owner_name:     form.ownerName,
        owner_phone:    form.ownerPhone,
        plan_id:        Number(form.plan_id),
        city_id:        Number(form.city_id),
        branch_count:   Number(form.branches),
        trial_days:     Number(form.trialDays),
        discount_pct:   Number(form.discount),
        billing_period: form.billing_period,
        setup_roles:    form.setupRoles,
        setup_products: form.setupProducts,
        send_welcome:   form.sendWelcome,
      };
      if (form.ownerEmail.trim())                      body.owner_email = form.ownerEmail.trim();
      if (form.area_id)                                body.area_id     = Number(form.area_id);
      if (form.commercialReg.trim().length === 10)     body.cr_number   = form.commercialReg.trim();
      if (form.taxNumber.trim().length === 15)         body.vat_number  = form.taxNumber.trim();
      return subscribersService.create(body);
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["super-admin", "subscribers"] });
      navigate(`/stores/${res.data.subscriber.id}`);
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "حدث خطأ، حاول مرة أخرى";
      // لو الـ slug مكرر نقترح slug جديد تلقائياً
      if (message.toLowerCase().includes("slug")) {
        const suffix = Math.floor(Math.random() * 900) + 100;
        const cleanSlug = form.slug.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\-_]/g, "");
        setForm(f => ({ ...f, slug: `${cleanSlug}-${suffix}` }));
        setError(`الرابط "${form.slug}" محجوز، تم اقتراح رابط جديد. اضغط "إنشاء المحل" مرة أخرى.`);
      } else {
        setError(message);
      }
    },
  });

  const s = (k: keyof typeof form) => (v: string | boolean) => setForm(f => ({ ...f, [k]: v }));

  function handleSubmit() {
    setError("");
    if (!form.name.trim())        return setError("الاسم التجاري مطلوب");
    if (!form.slug.trim())        return setError("رابط النظام مطلوب");
    if (!form.ownerName.trim())   return setError("اسم المالك مطلوب");
    if (!form.ownerPhone.trim())  return setError("جوال المالك مطلوب");
    if (!form.plan_id)            return setError("يجب اختيار الباقة");
    if (!form.city_id)            return setError("يجب اختيار المدينة");
    mutate();
  }

  return (
    <div className="p-6 mx-auto space-y-4" dir="rtl">

      {/* Breadcrumb + Title */}
      <div className="rounded-2xl bg-white px-5 py-4 space-y-1"
        style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
        <nav className="flex items-center gap-1.5 text-xs text-slate-400">
          <button onClick={() => navigate("/stores")} className="hover:text-indigo-500 transition cursor-pointer">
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

      {/* المنشأة */}
      <Section title="المنشأة">
        <div className="grid grid-cols-2 gap-x-5 gap-y-4">
          <Input label="الاسم التجاري" placeholder="اسم المحل" required value={form.name} onChange={s("name") as (v: string) => void} />
          <Input label="رابط النظام" placeholder="shop-name" required value={form.slug} onChange={s("slug") as (v: string) => void} prefix=".opticflow.sa" />
          <Input label="السجل التجاري (10 أرقام) — اختياري" placeholder="1010xxxxxx" dir="ltr" value={form.commercialReg} onChange={s("commercialReg") as (v: string) => void} />
          <Input label="الرقم الضريبي (15 رقم) — اختياري" placeholder="3xxxxxxxxxxxx3" dir="ltr" value={form.taxNumber} onChange={s("taxNumber") as (v: string) => void} />
          {/* المدينة */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 text-right">
              المدينة <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <select dir="rtl" value={form.city_id}
                onChange={e => { s("city_id")(e.target.value); s("area_id")(""); }}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition cursor-pointer">
                <option value="">اختر المدينة</option>
                {cities.map(c => <option key={c.id} value={String(c.id)}>{c.name_ar}</option>)}
              </select>
              <ChevronLeft className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 -rotate-90 text-slate-400" />
            </div>
          </div>
          {/* المنطقة */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 text-right">المنطقة</label>
            <div className="relative">
              <select dir="rtl" value={form.area_id} onChange={e => s("area_id")(e.target.value)}
                disabled={!form.city_id || areas.length === 0}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition cursor-pointer disabled:opacity-50">
                <option value="">اختر المنطقة</option>
                {areas.map(a => <option key={a.id} value={String(a.id)}>{a.name_ar}</option>)}
              </select>
              <ChevronLeft className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 -rotate-90 text-slate-400" />
            </div>
          </div>
        </div>
      </Section>

      {/* حساب المالك */}
      <Section title="حساب المالك" sub="يدخل المالك بجواله وكلمة المرور التي يعيّنها من رابط يصله برسالة.">
        <div className="grid grid-cols-2 gap-x-5 gap-y-4">
          <Input label="اسم المالك" required value={form.ownerName} onChange={s("ownerName") as (v: string) => void} />
          <Input label="جوال المالك" required placeholder="+966xxxxxxxxx" dir="ltr" value={form.ownerPhone} onChange={s("ownerPhone") as (v: string) => void} />
          <div className="col-span-2">
            <Input label="البريد الإلكتروني" dir="ltr" placeholder="owner@example.com" value={form.ownerEmail} onChange={s("ownerEmail") as (v: string) => void} />
          </div>
        </div>
      </Section>

      {/* الاشتراك */}
      <Section title="الاشتراك">
        <div className="grid grid-cols-3 gap-x-5 gap-y-4">
          {/* الباقة من الـ API */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 text-right">
              الباقة <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <select
                dir="rtl"
                value={form.plan_id}
                onChange={e => s("plan_id")(e.target.value)}
                className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition cursor-pointer"
              >
                <option value="">اختر الباقة</option>
                {plans.map(p => (
                  <option key={p.id} value={String(p.id)}>
                    {p.name_ar} · {(p.price / 100).toLocaleString("en-US")} ر.س
                  </option>
                ))}
              </select>
              <ChevronLeft className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 -rotate-90 text-slate-400" />
            </div>
          </div>

          <Input label="عدد الفروع" dir="ltr" value={form.branches} onChange={s("branches") as (v: string) => void} />

          <SelectField label="البداية" value={form.trialDays} onChange={s("trialDays") as (v: string) => void} options={[
            { value: "14", label: "تجربة 14 يوماً" },
            { value: "7",  label: "تجربة 7 أيام" },
            { value: "30", label: "تجربة 30 يوماً" },
            { value: "0",  label: "بدون تجربة" },
          ]} />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 text-right">خصم متفق عليه</label>
            <div className="flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2.5 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-50 transition">
              <span className="text-sm text-slate-400 pl-2">%</span>
              <input dir="ltr" value={form.discount} onChange={e => s("discount")(e.target.value)}
                className="flex-1 text-sm text-slate-700 outline-none bg-transparent" />
            </div>
          </div>

          <SelectField label="مدة العقد" value={form.billing_period} onChange={s("billing_period") as (v: string) => void} options={[
            { value: "monthly", label: "شهري" },
            { value: "yearly",  label: "سنوي" },
          ]} />
        </div>
      </Section>

      {/* الإعداد الأولي */}
      <Section title="الإعداد الأولي">
        <div className="space-y-3.5">
          <Checkbox checked={form.setupRoles}    onChange={s("setupRoles") as (v: boolean) => void}    label="إنشاء الأدوار الافتراضية (مدير فرع، كاشير، أخصائي، محاسب)" />
          <Checkbox checked={form.setupProducts} onChange={s("setupProducts") as (v: boolean) => void} label="تحميل كتالوج الأصناف النموذجي (إطارات ومعدسات شائعة)" />
          <Checkbox checked={form.sendWelcome}   onChange={s("sendWelcome") as (v: boolean) => void}   label="إرسال رسالة ترحيب وروابط الدخول للمالك" />
        </div>
      </Section>

      {/* Actions */}
      <div className="space-y-3 pt-1 pb-6">
        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 text-right">{error}</p>
        )}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate("/stores")}
            className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer active:scale-95"
          >
            إلغاء
          </button>
          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-7 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 transition cursor-pointer active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                جارٍ الإنشاء...
              </>
            ) : "إنشاء المحل"}
          </button>
        </div>
      </div>

    </div>
  );
}
