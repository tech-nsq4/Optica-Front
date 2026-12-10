import { useState } from "react";
import { MapPin, Check } from "lucide-react";
import { Field, ErrorMsg, SubmitButton, BackButton, InfoBanner } from "../primitives";
import { inputCls } from "../../constants";

interface Props {
  isPending: boolean;
  error:     string;
  onSubmit:  (v: { branchName: string; cityId: number | null; areaId: number | null; phone: string }) => void;
  onBack:    () => void;
}

export function StepBranch({ isPending, error, onSubmit, onBack }: Props) {
  const [branchName, setBranchName] = useState("");
  const [cityId,     setCityId]     = useState<number | null>(null);
  const [areaId,     setAreaId]     = useState<number | null>(null);
  const [phone,      setPhone]      = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cityId) return;
    onSubmit({ branchName, cityId, areaId, phone });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      <InfoBanner icon={MapPin}>
        أدخل بيانات الفرع الرئيسي، ويمكنك إضافة فروع أخرى لاحقاً.
      </InfoBanner>

      <Field label="اسم الفرع">
        <input dir="rtl" value={branchName} onChange={(e) => setBranchName(e.target.value)}
          placeholder="الفرع الرئيسي" required className={inputCls} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="المدينة">
          <input dir="rtl" value={cityId ?? ""} onChange={(e) => setCityId(Number(e.target.value) || null)} 
            placeholder="أدخل المدينة" required className={inputCls} />
        </Field>
        <Field label="الحي">
          <input dir="rtl" value={areaId ?? ""} onChange={(e) => setAreaId(Number(e.target.value) || null)}
            placeholder="أدخل الحي" className={inputCls} />
        </Field>
      </div>

      <Field label="رقم هاتف الفرع" optional>
        <input dir="ltr" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
          placeholder="0112345678" className={`${inputCls} text-right`} />
      </Field>

      <ErrorMsg msg={error} />

      <div className="flex gap-3 pt-1">
        <div className="flex-1">
          <SubmitButton loading={isPending} label="إنشاء الحساب" icon={Check} disabled={!cityId} />
        </div>
        <BackButton onClick={onBack} />
      </div>

    </form>
  );
}