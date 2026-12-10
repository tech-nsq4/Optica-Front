import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useSettings, useUpdateGeneralSettings } from "@/super-admin/hooks/useSettings";
import type { GeneralSettingsData } from "@/super-admin/services/settings.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

// ─── Shared primitives ────────────────────────────────────────────────────────

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="card overflow-hidden" style={{ boxShadow: SHADOW }}>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-slate-500 text-right">{label}</label>
      {children}
    </div>
  );
}

function Input({ value, onChange, dir = "rtl", placeholder, type = "text" }: {
  value: string; onChange: (v: string) => void; dir?: string; placeholder?: string; type?: string;
}) {
  return (
    <input
      type={type}
      dir={dir}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition"
    />
  );
}

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className="flex items-center gap-2 text-right cursor-pointer group">
      <span className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition",
        checked ? "border-indigo-500 bg-indigo-500" : "border-slate-300 bg-white group-hover:border-indigo-300"
      )}>
        {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
      </span>
      <span className="text-sm text-slate-600">{label}</span>
    </button>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function GeneralSettings() {
  const { data, isLoading } = useSettings();
  const { mutate, isPending } = useUpdateGeneralSettings();

  const remote = data?.data.settings.general;

  const [vat,         setVat]      = useState("");
  const [vatFrom,     setVatFrom]  = useState("");
  const [currency,    setCurrency] = useState("ريال سعودي SAR");
  const [sellerName,  setSeller]   = useState("");
  const [vatNumber,   setVatNum]   = useState("");
  const [ownerMfa,    setOwner]    = useState(false);
  const [staffMfa,    setStaff]    = useState(false);
  const [minPass,     setMinPass]  = useState("");
  const [lockout,     setLockout]  = useState("");

  // Seed form from API once loaded
  useEffect(() => {
    if (!remote) return;
    setVat(String(remote.vat.rate));
    setVatFrom(remote.vat.effective_from);
    setCurrency(remote.currency_label);
    setSeller(remote.seller_name);
    setVatNum(remote.seller_vat_number);
    setOwner(remote.require_owner_2fa);
    setStaff(remote.require_staff_2fa);
    setMinPass(String(remote.password_min_length));
    setLockout(String(remote.lockout_attempts));
  }, [remote]);

  function handleSave() {
    const body: Partial<GeneralSettingsData> & { vat_rate: number; vat_effective_from: string } = {
      vat_rate:           Number(vat),
      vat_effective_from: vatFrom,
      currency_label:     currency,
      seller_name:        sellerName,
      seller_vat_number:  vatNumber,
      require_owner_2fa:  ownerMfa,
      require_staff_2fa:  staffMfa,
      password_min_length: Number(minPass),
      lockout_attempts:   Number(lockout),
    };
    mutate(body);
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* الضريبة والعملة */}
      <Section title="الضريبة والعملة" sub="تغيير النسبة يسري على كل المحلات في التاريخ المحدد.">
        <div className="grid grid-cols-3 gap-4">
          <Field label="ضريبة القيمة المضافة">
            <div className="flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2.5 focus-within:border-indigo-400 transition">
              <span className="text-sm text-slate-400 pl-2">%</span>
              <input
                dir="ltr"
                value={vat}
                onChange={e => setVat(e.target.value)}
                className="flex-1 bg-transparent text-sm text-slate-700 outline-none"
              />
            </div>
          </Field>
          <Field label="يسري من">
            <input
              type="date"
              value={vatFrom}
              onChange={e => setVatFrom(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition"
            />
          </Field>
          <Field label="العملة">
            <select
              dir="rtl"
              value={currency}
              onChange={e => setCurrency(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition cursor-pointer"
            >
              <option value="ريال سعودي SAR">ريال سعودي SAR</option>
              <option value="دولار أمريكي USD">دولار أمريكي USD</option>
            </select>
          </Field>
        </div>
      </Section>

      {/* بيانات نسق كبائع */}
      <Section title="بيانات نسق كبائع" sub="تظهر في فواتير الاشتراك.">
        <div className="grid grid-cols-2 gap-4">
          <Field label="الاسم">
            <Input value={sellerName} onChange={setSeller} />
          </Field>
          <Field label="الرقم الضريبي">
            <Input value={vatNumber} onChange={setVatNum} dir="ltr" />
          </Field>
        </div>
      </Section>

      {/* الأمان */}
      <Section title="الأمان">
        <div className="space-y-4">
          <div className="space-y-2.5">
            <Checkbox checked={ownerMfa} onChange={setOwner} label="إلزام التحقق الثنائي لمالكي المحلات" />
            <Checkbox checked={staffMfa} onChange={setStaff} label="إلزام التحقق الثنائي لكل موظفي المحلات" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="أقل طول لكلمة المرور">
              <Input value={minPass} onChange={setMinPass} dir="ltr" />
            </Field>
            <Field label="قفل بعد محاولات خاطئة">
              <Input value={lockout} onChange={setLockout} dir="ltr" />
            </Field>
          </div>
        </div>
      </Section>

      {/* Save */}
      <div className="flex justify-start">
        <button
          onClick={handleSave}
          disabled={isPending}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          حفظ
        </button>
      </div>
    </div>
  );
}
