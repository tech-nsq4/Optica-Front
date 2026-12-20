import { useEffect, useState } from "react";
import { Percent, Store, ShieldCheck } from "lucide-react";
import { useSettings, useUpdateGeneralSettings } from "@/super-admin/hooks/useSettings";
import type { GeneralSettingsData } from "@/super-admin/services/settings.service";
import {
  Section, Field, TextInput, SelectInput, Toggle, SaveBar, PageLoading, PageError,
} from "./settingsUi";

const CURRENCY_OPTIONS = ["ريال سعودي SAR", "دولار أمريكي USD"];

export function GeneralSettings() {
  const { data, isLoading, isError, error } = useSettings();
  const mutation = useUpdateGeneralSettings();

  const remote = data?.data.settings.general;

  const [vat, setVat] = useState("");
  const [vatFrom, setVatFrom] = useState("");
  const [currency, setCurrency] = useState(CURRENCY_OPTIONS[0]);
  const [sellerName, setSellerName] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [ownerMfa, setOwnerMfa] = useState(false);
  const [staffMfa, setStaffMfa] = useState(false);
  const [minPass, setMinPass] = useState("");
  const [lockout, setLockout] = useState("");
  const [localError, setLocalError] = useState("");

  // Seed the form from the API whenever fresh data arrives
  useEffect(() => {
    if (!remote) return;
    setVat(String(remote.vat.rate));
    setVatFrom(remote.vat.effective_from);
    setCurrency(remote.currency_label);
    setSellerName(remote.seller_name);
    setVatNumber(remote.seller_vat_number);
    setOwnerMfa(remote.require_owner_2fa);
    setStaffMfa(remote.require_staff_2fa);
    setMinPass(String(remote.password_min_length));
    setLockout(String(remote.lockout_attempts));
  }, [remote]);

  function validate(): string {
    const rate = Number(vat);
    if (vat.trim() === "" || Number.isNaN(rate) || rate < 0 || rate > 100)
      return "نسبة الضريبة يجب أن تكون بين 0 و100.";
    if (!vatFrom) return "حدد تاريخ سريان الضريبة.";
    if (!sellerName.trim()) return "اسم البائع مطلوب.";
    if (!vatNumber.trim()) return "الرقم الضريبي مطلوب.";
    const pass = Number(minPass);
    if (!Number.isInteger(pass) || pass < 6) return "أقل طول لكلمة المرور هو 6 أحرف.";
    const attempts = Number(lockout);
    if (!Number.isInteger(attempts) || attempts < 1) return "عدد المحاولات يجب أن يكون 1 أو أكثر.";
    return "";
  }

  function handleSave() {
    const problem = validate();
    setLocalError(problem);
    if (problem) return;

    const body: Partial<GeneralSettingsData> & { vat_rate: number; vat_effective_from: string } = {
      vat_rate: Number(vat),
      vat_effective_from: vatFrom,
      currency_label: currency,
      seller_name: sellerName.trim(),
      seller_vat_number: vatNumber.trim(),
      require_owner_2fa: ownerMfa,
      require_staff_2fa: staffMfa,
      password_min_length: Number(minPass),
      lockout_attempts: Number(lockout),
    };
    mutation.mutate(body);
  }

  if (isLoading) return <PageLoading />;
  if (isError) return <PageError error={error} />;

  return (
    <div className="space-y-5">
      <Section
        title="الضريبة والعملة"
        sub="تغيير النسبة يسري على كل المحلات في التاريخ المحدد."
        icon={Percent}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="ضريبة القيمة المضافة (%)">
            <TextInput value={vat} onChange={setVat} dir="ltr" type="number" min={0} max={100} />
          </Field>
          <Field label="يسري من">
            <TextInput value={vatFrom} onChange={setVatFrom} dir="ltr" type="date" />
          </Field>
          <Field label="العملة">
            <SelectInput value={currency} onChange={setCurrency} options={CURRENCY_OPTIONS} />
          </Field>
        </div>
      </Section>

      <Section title="بيانات نسق كبائع" sub="تظهر في فواتير الاشتراك." icon={Store}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="الاسم">
            <TextInput value={sellerName} onChange={setSellerName} />
          </Field>
          <Field label="الرقم الضريبي">
            <TextInput value={vatNumber} onChange={setVatNumber} dir="ltr" />
          </Field>
        </div>
      </Section>

      <Section title="الأمان" icon={ShieldCheck}>
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-50/70 p-1 ring-1 ring-slate-100">
            <Toggle checked={ownerMfa} onChange={setOwnerMfa} label="إلزام التحقق الثنائي لمالكي المحلات" />
            <Toggle checked={staffMfa} onChange={setStaffMfa} label="إلزام التحقق الثنائي لكل موظفي المحلات" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="أقل طول لكلمة المرور">
              <TextInput value={minPass} onChange={setMinPass} dir="ltr" type="number" min={6} />
            </Field>
            <Field label="قفل بعد محاولات خاطئة">
              <TextInput value={lockout} onChange={setLockout} dir="ltr" type="number" min={1} />
            </Field>
          </div>
        </div>
      </Section>

      <SaveBar onSave={handleSave} mutation={mutation} localError={localError} />
    </div>
  );
}