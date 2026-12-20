import { useEffect, useState } from "react";
import { MessageSquare, Wifi, CreditCard, ShieldPlus, KeyRound } from "lucide-react";
import { useSettings, useUpdateProviderSettings } from "@/super-admin/hooks/useSettings";
import {
  Section, Field, TextInput, SelectInput, StatusBadge, SaveBar, PageLoading, PageError,
} from "./settingsUi";

const SMS_OPTIONS = ["unifonic", "taqnyat", "msegat"];
const SMS_LABELS: Record<string, string> = { unifonic: "Unifonic", taqnyat: "Taqnyat", msegat: "Msegat" };
const WA_OPTIONS = ["360dialog", "twilio", "meta_direct"];
const WA_LABELS: Record<string, string> = { "360dialog": "360dialog", twilio: "Twilio", meta_direct: "Meta Direct" };
const PAY_OPTIONS = ["moyasar", "hyperpay", "tap", "stripe"];
const PAY_LABELS: Record<string, string> = { moyasar: "Moyasar", hyperpay: "HyperPay", tap: "Tap", stripe: "Stripe" };
const ENV_OPTIONS = ["production", "sandbox"];
const ENV_LABELS: Record<string, string> = { production: "الإنتاج", sandbox: "تجريبي" };

function KeyHint({ label, hint }: { label: string; hint: string | null | undefined }) {
  return (
    <Field label={label} hint="المفاتيح محفوظة في ملف البيئة على السيرفر ولا يمكن تعديلها من هنا">
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
        <KeyRound className="h-4 w-4 shrink-0 text-slate-400" />
        <span dir="ltr" className="flex-1 truncate text-start font-mono text-sm text-slate-500">
          {hint || "غير مُعدّ"}
        </span>
        <StatusBadge label={hint ? "مُعدّ" : "غير مُعدّ"} color={hint ? "green" : "amber"} />
      </div>
    </Field>
  );
}

export function ProvidersSettings() {
  const { data, isLoading, isError, error } = useSettings();
  const mutation = useUpdateProviderSettings();

  const remote = data?.data.settings.providers;

  const [smsProvider, setSmsProvider] = useState("unifonic");
  const [senderName, setSenderName] = useState("");
  const [waProvider, setWaProvider] = useState("360dialog");
  const [payGateway, setPayGateway] = useState("moyasar");
  const [payEnv, setPayEnv] = useState("production");
  const [insProvider, setInsProvider] = useState("");

  useEffect(() => {
    if (!remote) return;
    setSmsProvider(remote.sms.provider);
    setSenderName(remote.sms.sender_id);
    setWaProvider(remote.whatsapp.provider);
    setPayGateway(remote.payment.gateway);
    setPayEnv(remote.payment.environment);
    setInsProvider(remote.insurance.provider ?? "");
  }, [remote]);

  function handleSave() {
    mutation.mutate({
      sms_provider: smsProvider,
      sms_sender_id: senderName.trim(),
      whatsapp_provider: waProvider,
      payment_gateway: payGateway,
      payment_environment: payEnv,
      ...(insProvider.trim() ? { insurance_provider: insProvider.trim() } : {}),
    });
  }

  if (isLoading) return <PageLoading />;
  if (isError) return <PageError error={error} />;

  const waConnected = remote?.whatsapp.status === "connected";

  return (
    <div className="space-y-5">
      <Section title="الرسائل النصية" icon={MessageSquare}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="المزوّد">
            <SelectInput value={smsProvider} onChange={setSmsProvider} options={SMS_OPTIONS} labels={SMS_LABELS} />
          </Field>
          <Field label="اسم المرسِل">
            <TextInput value={senderName} onChange={setSenderName} />
          </Field>
          <div className="sm:col-span-2">
            <KeyHint label="مفتاح API" hint={remote?.sms.api_key_hint} />
          </div>
        </div>
      </Section>

      <Section title="واتساب للأعمال" icon={Wifi}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="المزوّد">
            <SelectInput value={waProvider} onChange={setWaProvider} options={WA_OPTIONS} labels={WA_LABELS} />
          </Field>
          <Field label="الحالة">
            <div className="pt-1">
              <StatusBadge label={waConnected ? "متصل" : "غير متصل"} color={waConnected ? "green" : "slate"} />
            </div>
          </Field>
          <div className="sm:col-span-2">
            <KeyHint label="مفتاح API" hint={remote?.whatsapp.api_key_hint} />
          </div>
        </div>
      </Section>

      <Section title="الدفع" icon={CreditCard}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="بوابة الدفع">
            <SelectInput value={payGateway} onChange={setPayGateway} options={PAY_OPTIONS} labels={PAY_LABELS} />
          </Field>
          <Field label="البيئة">
            <SelectInput value={payEnv} onChange={setPayEnv} options={ENV_OPTIONS} labels={ENV_LABELS} />
          </Field>
          <Field label="الحالة">
            <div className="pt-1">
              <StatusBadge
                label={ENV_LABELS[payEnv] ?? payEnv}
                color={payEnv === "production" ? "indigo" : "slate"}
              />
            </div>
          </Field>
          <div className="sm:col-span-3">
            <KeyHint label="المفتاح السري" hint={remote?.payment.secret_hint} />
          </div>
        </div>
      </Section>

      <Section title="التأمين (نقيس)" sub="عبر مزوّد ربط معتمد لباقة المؤسسات." icon={ShieldPlus}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="المزوّد">
            <TextInput value={insProvider} onChange={setInsProvider} placeholder="لم يُحدد بعد" />
          </Field>
          <Field label="الحالة">
            <div className="pt-1">
              <StatusBadge
                label={insProvider.trim() ? "محدد" : "لم يُحدد"}
                color={insProvider.trim() ? "indigo" : "slate"}
              />
            </div>
          </Field>
        </div>
      </Section>

      <SaveBar onSave={handleSave} mutation={mutation} />
    </div>
  );
}