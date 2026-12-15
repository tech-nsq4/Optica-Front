import { useState } from "react";
import { MapPin, Check } from "lucide-react";
import { Field, ErrorMsg, SubmitButton, BackButton, InfoBanner, Select } from "../primitives";
import { inputCls } from "../../constants";
import { useCities, useAreas } from "@/admin/hooks/useCities";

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

  const { data: citiesData, isLoading: citiesLoading } = useCities();
  const { data: areasData, isLoading: areasLoading } = useAreas(cityId);

  const cities = citiesData?.data.cities || [];
  const areas = areasData?.data.areas || [];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cityId) return;
    onSubmit({ branchName, cityId, areaId, phone });
  }

  function handleCityChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    setCityId(value ? Number(value) : null);
    setAreaId(null); // إعادة تعيين الحي عند تغيير المدينة
  }

  function handleAreaChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    setAreaId(value ? Number(value) : null);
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
          <Select
            dir="rtl"
            value={cityId ?? ""}
            onChange={handleCityChange}
            required
            disabled={citiesLoading}
          >
            <option value="" disabled>
              {citiesLoading ? "جاري التحميل..." : "اختر المدينة"}
            </option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name_ar}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="الحي">
          <Select
            dir="rtl"
            value={areaId ?? ""}
            onChange={handleAreaChange}
            disabled={!cityId || areasLoading}
          >
            <option value="">
              {!cityId ? "اختر المدينة أولاً" : areasLoading ? "جاري التحميل..." : "اختر الحي (اختياري)"}
            </option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name_ar}
              </option>
            ))}
          </Select>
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