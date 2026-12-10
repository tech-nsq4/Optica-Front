import { useEffect, useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { useSettings, useUpdateProviderSettings } from "@/super-admin/hooks/useSettings";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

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

function SelectField({ label, value, onChange, options, labels }: {
  label: string; value: string; onChange: (v: string) => void;
  options: string[]; labels?: Record<string, string>;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-slate-500 text-right">{label}</label>
      <div className="relative">
        <select
          dir="rtl"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition cursor-pointer"
        >
          {options.map(o => <option key={o} value={o}>{labels?.[o] ?? o}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
      </div>
    </div>
  );
}

function ApiKeyField({ label, hint }: { label: string; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-slate-500 text-right">{label}</label>
      <input
        dir="ltr"
        type="password"
        placeholder="أدخل مفتاح جديد للتحديث"
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition"
      />
      {hint && <p className="text-[11px] text-slate-400 text-right">{hint}</p>}
    </div>
  );
}

function StatusBadge({ label, color }: { label: string; color: "green" | "indigo" | "slate" }) {
  const cls = {
    green:  "bg-emerald-50 text-emerald-600",
    indigo: "bg-indigo-50 text-indigo-600",
    slate:  "bg-slate-100 text-slate-400",
  }[color];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}

// Map API values → display labels and back
const SMS_OPTIONS   = ["unifonic", "taqnyat", "msegat"];
const SMS_LABELS: Record<string, string> = { unifonic: "Unifonic", taqnyat: "Taqnyat", msegat: "Msegat" };
const WA_OPTIONS    = ["360dialog", "twilio", "meta_direct"];
const WA_LABELS: Record<string, string>  = { "360dialog": "360dialog", twilio: "Twilio", meta_direct: "Meta Direct" };
const PAY_OPTIONS   = ["moyasar", "hyperpay", "tap", "stripe"];
const PAY_LABELS: Record<string, string> = { moyasar: "Moyasar", hyperpay: "HyperPay", tap: "Tap", stripe: "Stripe" };
const ENV_OPTIONS   = ["production", "sandbox"];
const ENV_LABELS: Record<string, string> = { production: "الإنتاج", sandbox: "تجريبي" };

export function ProvidersSettings() {
  const { data, isLoading } = useSettings();
  const { mutate, isPending } = useUpdateProviderSettings();

  const remote = data?.data.settings.providers;

  const [smsProvider,  setSms]     = useState("unifonic");
  const [senderName,   setSender]  = useState("OpticFlow");
  const [waProvider,   setWa]      = useState("360dialog");
  const [payGateway,   setPay]     = useState("moyasar");
  const [payEnv,       setEnv]     = useState("production");
  const [insProvider,  setIns]     = useState("");

  useEffect(() => {
    if (!remote) return;
    setSms(remote.sms.provider);
    setSender(remote.sms.sender_id);
    setWa(remote.whatsapp.provider);
    setPay(remote.payment.gateway);
    setEnv(remote.payment.environment);
    setIns(remote.insurance.provider ?? "");
  }, [remote]);

  function handleSave() {
    mutate({
      sms_provider:    smsProvider,
      sms_sender_id:   senderName,
      whatsapp_provider: waProvider,
      payment_gateway: payGateway,
      payment_environment: payEnv,
      ...(insProvider ? { insurance_provider: insProvider } : {}),
    });
  }

  const waStatus  = remote?.whatsapp.status === "connected" ? "متصل" : "غير متصل";
  const waColor   = remote?.whatsapp.status === "connected" ? "green" : "slate";
  const payColor  = payEnv === "production" ? "indigo" : "slate";
  const payLabel  = ENV_LABELS[payEnv] ?? payEnv;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* الرسائل النصية */}
      <Section title="الرسائل النصية">
        <div className="grid grid-cols-2 gap-4">
          <SelectField
            label="المزوّد"
            value={smsProvider}
            onChange={setSms}
            options={SMS_OPTIONS}
            labels={SMS_LABELS}
          />
          <ApiKeyField
            label="مفتاح API"
            hint="المفاتيح في ملف البيئة على السيرفر ولا تُعرض هنا"
          />
          <div className="col-span-2 space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 text-right">اسم المرسِل</label>
            <input
              dir="rtl"
              value={senderName}
              onChange={e => setSender(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition"
            />
          </div>
        </div>
      </Section>

      {/* واتساب للأعمال */}
      <Section title="واتساب للأعمال">
        <div className="grid grid-cols-2 gap-4 items-end">
          <SelectField
            label="المزوّد"
            value={waProvider}
            onChange={setWa}
            options={WA_OPTIONS}
            labels={WA_LABELS}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 text-right">الحالة</label>
            <StatusBadge label={waStatus} color={waColor as "green" | "slate"} />
          </div>
        </div>
      </Section>

      {/* الدفع */}
      <Section title="الدفع">
        <div className="grid grid-cols-3 gap-4 items-end">
          <SelectField
            label="بوابة الدفع"
            value={payGateway}
            onChange={setPay}
            options={PAY_OPTIONS}
            labels={PAY_LABELS}
          />
          <SelectField
            label="البيئة"
            value={payEnv}
            onChange={setEnv}
            options={ENV_OPTIONS}
            labels={ENV_LABELS}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 text-right">الحالة</label>
            <StatusBadge label={payLabel} color={payColor as "indigo" | "slate"} />
          </div>
        </div>
      </Section>

      {/* التأمين */}
      <Section title="التأمين (نقيس)" sub="عبر مزوّد ربط معتمد لباقة المؤسسات.">
        <div className="grid grid-cols-2 gap-4 items-end">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 text-right">المزوّد</label>
            <input
              dir="rtl"
              value={insProvider}
              onChange={e => setIns(e.target.value)}
              placeholder="لم يُحدد بعد"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 text-right">الحالة</label>
            <StatusBadge
              label={insProvider ? "محدد" : "لم يُحدد"}
              color={insProvider ? "indigo" : "slate"}
            />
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
