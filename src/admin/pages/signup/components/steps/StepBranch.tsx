import { useState } from "react";
import { MapPin, Check } from "lucide-react";
import { Field, ErrorMsg, SubmitButton, BackButton, InfoBanner, Select } from "../primitives";
import { inputBaseCls, inputToneCls } from "../../constants";
import { useCities, useAreas } from "@/admin/hooks/useCities";

interface Props {
  isPending: boolean;
  error: string;
  onSubmit: (v: { branchName: string; cityId: number | null; areaId: number | null; phone: string }) => void;
  onBack: () => void;
}

interface Errs {
  branchName?: string;
  city?: string;
  phone?: string;
}

function validate(branchName: string, _cityId: number | null, phone: string): Errs {
  const errs: Errs = {};

  if (!branchName.trim()) errs.branchName = "اسم الفرع مطلوب";
  else if (branchName.trim().length < 2) errs.branchName = "اسم الفرع قصير جداً";

  // المدينة اختيارية مؤقتاً — الـ endpoint غير متاح حالياً
  // if (!cityId) errs.city = "اختيار المدينة مطلوب";

  if (phone.trim() && !/^(05\d{8}|01[0-9]\d{8})$/.test(phone.replace(/\s/g, ""))) {
    errs.phone = "أدخل رقم هاتف صحيح";
  }

  return errs;
}

export function StepBranch({ isPending, error, onSubmit, onBack }: Props) {
  const [branchName, setBranchName] = useState("");
  const [cityId, setCityId] = useState<number | null>(null);
  const [areaId, setAreaId] = useState<number | null>(null);
  const [phone, setPhone] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const { data: citiesData, isLoading: citiesLoading } = useCities();
  const { data: areasData, isLoading: areasLoading } = useAreas(cityId);

  const cities = citiesData?.data.cities || [];
  const areas = areasData?.data.areas || [];

  const liveErrs = validate(branchName, cityId, phone);

  function touch(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ branchName: true, city: true, phone: true });
    const errs = validate(branchName, cityId, phone);
    if (Object.keys(errs).length > 0) return;
    onSubmit({ branchName, cityId, areaId, phone });
  }

  function handleCityChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    setCityId(value ? Number(value) : null);
    setAreaId(null);
    touch("city");
  }

  function handleAreaChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setAreaId(e.target.value ? Number(e.target.value) : null);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <InfoBanner icon={MapPin}>
        أدخل بيانات الفرع الرئيسي، ويمكنك إضافة فروع أخرى لاحقاً.
      </InfoBanner>

      <Field label="اسم الفرع" error={touched.branchName ? liveErrs.branchName : undefined}>
        <input
          dir="rtl" value={branchName}
          onChange={(e) => setBranchName(e.target.value)}
          onBlur={() => touch("branchName")}
          placeholder="الفرع الرئيسي"
          className={`${inputBaseCls} ${touched.branchName && liveErrs.branchName ? inputToneCls.bad : inputToneCls.ok}`}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="المدينة" error={touched.city ? liveErrs.city : undefined}>
          <Select dir="rtl" value={cityId ?? ""} onChange={handleCityChange} disabled={citiesLoading}>
            <option value="" disabled>{citiesLoading ? "جاري التحميل..." : "اختر المدينة"}</option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>{city.name_ar}</option>
            ))}
          </Select>
        </Field>
        <Field label="الحي">
          <Select dir="rtl" value={areaId ?? ""} onChange={handleAreaChange} disabled={!cityId || areasLoading}>
            <option value="">
              {!cityId ? "اختر المدينة أولاً" : areasLoading ? "جاري التحميل..." : "اختر الحي (اختياري)"}
            </option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>{area.name_ar}</option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="رقم هاتف الفرع" optional error={touched.phone ? liveErrs.phone : undefined}>
        <input
          dir="ltr" type="tel" inputMode="tel" value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onBlur={() => touch("phone")}
          placeholder="0112345678"
          className={`${inputBaseCls} text-right ${touched.phone && liveErrs.phone ? inputToneCls.bad : inputToneCls.ok}`}
        />
      </Field>

      <ErrorMsg msg={error} />

      <div className="flex gap-3 pt-1">
        <div className="flex-1">
          <SubmitButton loading={isPending} label="إنشاء الحساب" icon={Check} />
        </div>
        <BackButton onClick={onBack} />
      </div>
    </form>
  );
}
