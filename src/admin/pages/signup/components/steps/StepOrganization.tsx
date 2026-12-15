import { useState } from "react";
import { Check, CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import { Field, ErrorMsg, SubmitButton, BackButton, Select } from "../primitives";
import { inputCls } from "../../constants";
import { useCities, useAreas } from "@/admin/hooks/useCities";

interface SubmitValues {
  name: string; slug: string; vatNumber: string; crNumber: string;
  cityId: number | null; areaId: number | null;
  branchCount: number; dealsWithInsurance: boolean;
}

interface Props {
  isPending:    boolean;
  error:        string;
  slugStatus:   "idle" | "checking" | "ok" | "taken";
  onSubmit:     (v: SubmitValues) => void;
  onBack:       () => void;
  onSlugChange: (slug: string) => void;
}

const SLUG_ICON = {
  idle:     <Circle       className="h-4 w-4 text-slate-300" />,
  checking: <Loader2      className="h-4 w-4 animate-spin text-slate-400" />,
  ok:       <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
  taken:    <XCircle      className="h-4 w-4 text-red-500" />,
};

export function StepOrganization({ isPending, error, slugStatus, onSubmit, onBack, onSlugChange }: Props) {
  const [name,      setName]      = useState("");
  const [slug,      setSlug]      = useState("");
  const [vat,       setVat]       = useState("");
  const [cr,        setCr]        = useState("");
  const [cityId,    setCityId]    = useState<number | null>(null);
  const [areaId,    setAreaId]    = useState<number | null>(null);
  const [branches,  setBranches]  = useState("1");
  const [insurance, setInsurance] = useState(false);

  const { data: citiesData, isLoading: citiesLoading } = useCities();
  const { data: areasData, isLoading: areasLoading } = useAreas(cityId);

  const cities = citiesData?.data.cities || [];
  const areas = areasData?.data.areas || [];

  function handleNameChange(v: string) {
    setName(v);
    const gen = v.toLowerCase()
      .replace(/[\u0600-\u06FF\s]+/g, "-").replace(/[^a-z0-9-]/g, "")
      .replace(/-+/g, "-").replace(/^-|-$/g, "");
    if (gen) { setSlug(gen); onSlugChange(gen); }
  }

  function handleSlugChange(v: string) {
    const clean = v.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-");
    setSlug(clean); onSlugChange(clean);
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (slugStatus === "taken" || !cityId || !cr.trim()) return;
    onSubmit({ name, slug, vatNumber: vat, crNumber: cr, cityId, areaId, branchCount: Number(branches), dealsWithInsurance: insurance });
  }

  const slugCls =
    slugStatus === "taken" ? "border-red-400 focus:border-red-400 focus:ring-red-500/10" :
    slugStatus === "ok"    ? "border-emerald-400 focus:border-emerald-400 focus:ring-emerald-500/10" : "";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      <Field label="اسم المنشأة">
        <input dir="rtl" value={name} onChange={(e) => handleNameChange(e.target.value)}
          placeholder="نظارات النخبة" required className={inputCls} />
      </Field>

      <Field label="الرابط المختصر" hint="أحرف إنجليزية وأرقام وشرطة فقط">
        <div className="relative">
          <input dir="ltr" value={slug} onChange={(e) => handleSlugChange(e.target.value)}
            placeholder="alnukhba" required minLength={3}
            className={`${inputCls} pl-10 ${slugCls}`} />
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2">{SLUG_ICON[slugStatus]}</span>
        </div>
        {slugStatus === "taken" && <p className="text-[12px] text-red-600">هذا الرابط محجوز، جرّب آخر</p>}
        {slugStatus === "ok" && <p className="text-[12px] text-emerald-600">الرابط متاح</p>}
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="الرقم الضريبي" optional>
          <input dir="ltr" value={vat} onChange={(e) => setVat(e.target.value)}
            placeholder="3xxxxxxxxxx3" className={inputCls} />
        </Field>
        <Field label="السجل التجاري">
          <input dir="ltr" value={cr} onChange={(e) => setCr(e.target.value)}
            placeholder="10xxxxxxxx" required className={inputCls} />
        </Field>
      </div>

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

      <Field label="عدد الأفرع المتوقع">
        <input dir="ltr" type="number" min={1} max={100} value={branches}
          onChange={(e) => setBranches(e.target.value)} required className={inputCls} />
      </Field>

      {/* Insurance switch */}
      <button
        type="button"
        role="switch"
        aria-checked={insurance}
        onClick={() => setInsurance((v) => !v)}
        className={`flex w-full items-center justify-between gap-4 rounded-lg border px-4 py-3 text-right transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 ${
          insurance ? "border-indigo-300 bg-indigo-50/60" : "border-slate-200 bg-white hover:border-slate-300"
        }`}
      >
        <span>
          <span className="block text-[13px] font-semibold text-slate-800">المحل يتعامل مع شركات التأمين</span>
          <span className="mt-0.5 block text-[12px] text-slate-500">هنفعّل لك ربط المطالبات والموافقات</span>
        </span>
        <span dir="ltr" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${insurance ? "bg-indigo-600" : "bg-slate-300"}`}>
          <span className={`absolute left-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow transition-transform ${insurance ? "translate-x-5" : "translate-x-0"}`}>
            {insurance && <Check className="h-3 w-3 text-indigo-600" strokeWidth={3.5} />}
          </span>
        </span>
      </button>

      <ErrorMsg msg={error} />

      <div className="flex gap-3 pt-1">
        <div className="flex-1">
          <SubmitButton loading={isPending} label="التالي" disabled={slugStatus === "taken" || !cityId || !cr.trim()} />
        </div>
        <BackButton onClick={onBack} />
      </div>

    </form>
  );
}