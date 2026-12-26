import { useState } from "react";
import { Check, CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import { Field, ErrorMsg, SubmitButton, BackButton, Select } from "../primitives";
import { inputBaseCls, inputToneCls } from "../../constants";
import { useCities, useAreas } from "@/admin/hooks/useCities";

interface SubmitValues {
  name: string; slug: string; vatNumber: string; crNumber: string;
  cityId: number | null; areaId: number | null;
  branchCount: number; dealsWithInsurance: boolean;
}

interface Props {
  isPending: boolean;
  error: string;
  slugStatus: "idle" | "checking" | "ok" | "taken";
  onSubmit: (v: SubmitValues) => void;
  onBack: () => void;
  onSlugChange: (slug: string) => void;
}

interface Errs {
  name?: string;
  slug?: string;
  cr?: string;
  vat?: string;
  city?: string;
  branches?: string;
}

const SLUG_ICON = {
  idle: <Circle className="h-4 w-4 text-slate-300" />,
  checking: <Loader2 className="h-4 w-4 animate-spin text-slate-400 motion-reduce:animate-none" />,
  ok: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
  taken: <XCircle className="h-4 w-4 text-red-500" />,
};

function validate(name: string, slug: string, cr: string, vat: string, _cityId: number | null, branches: string, slugStatus: string): Errs {
  const errs: Errs = {};

  if (!name.trim()) errs.name = "اسم المنشأة مطلوب";
  else if (name.trim().length < 2) errs.name = "اسم المنشأة قصير جداً";

  if (!slug.trim()) errs.slug = "الرابط المختصر مطلوب";
  else if (slug.length < 3) errs.slug = "الرابط يجب أن يكون 3 أحرف على الأقل";
  else if (slugStatus === "taken") errs.slug = "هذا الرابط محجوز، جرّب آخر";

  if (!cr.trim()) errs.cr = "السجل التجاري مطلوب";
  else if (!/^\d{10}$/.test(cr.trim())) errs.cr = "السجل التجاري يجب أن يكون 10 أرقام";

  if (vat.trim() && !/^3\d{13}3$/.test(vat.trim())) errs.vat = "الرقم الضريبي يجب أن يبدأ وينتهي بـ 3 ويكون 15 رقماً";

  // المدينة اختيارية مؤقتاً — الـ endpoint غير متاح حالياً
  // if (!cityId) errs.city = "اختيار المدينة مطلوب";

  const b = Number(branches);
  if (!branches || isNaN(b) || b < 1) errs.branches = "عدد الأفرع يجب أن يكون 1 على الأقل";
  else if (b > 100) errs.branches = "الحد الأقصى 100 فرع";

  return errs;
}

export function StepOrganization({ isPending, error, slugStatus, onSubmit, onBack, onSlugChange }: Props) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [vat, setVat] = useState("");
  const [cr, setCr] = useState("");
  const [cityId, setCityId] = useState<number | null>(null);
  const [areaId, setAreaId] = useState<number | null>(null);
  const [branches, setBranches] = useState("1");
  const [insurance, setInsurance] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const { data: citiesData, isLoading: citiesLoading } = useCities();
  const { data: areasData, isLoading: areasLoading } = useAreas(cityId);

  const cities = citiesData?.data.cities || [];
  const areas = areasData?.data.areas || [];

  const liveErrs = validate(name, slug, cr, vat, cityId, branches, slugStatus);

  function touch(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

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
    setAreaId(null);
    touch("city");
  }

  function handleAreaChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setAreaId(e.target.value ? Number(e.target.value) : null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ name: true, slug: true, cr: true, vat: true, city: true, branches: true });
    const errs = validate(name, slug, cr, vat, cityId, branches, slugStatus);
    if (Object.keys(errs).length > 0) return;
    onSubmit({ name, slug, vatNumber: vat, crNumber: cr, cityId, areaId, branchCount: Number(branches), dealsWithInsurance: insurance });
  }

  const slugTone =
    slugStatus === "taken" ? inputToneCls.bad :
    slugStatus === "ok" ? inputToneCls.good : inputToneCls.ok;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field label="اسم المنشأة" error={touched.name ? liveErrs.name : undefined}>
        <input
          dir="rtl" value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          onBlur={() => touch("name")}
          placeholder="نظارات النخبة"
          className={`${inputBaseCls} ${touched.name && liveErrs.name ? inputToneCls.bad : inputToneCls.ok}`}
        />
      </Field>

      <Field label="الرابط المختصر" hint="أحرف إنجليزية وأرقام وشرطة فقط" error={touched.slug ? liveErrs.slug : undefined}>
        <div className="relative">
          <input
            dir="ltr" value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            onBlur={() => touch("slug")}
            placeholder="alnukhba"
            minLength={3}
            className={`${inputBaseCls} pl-10 ${touched.slug && liveErrs.slug ? inputToneCls.bad : slugTone}`}
          />
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">{SLUG_ICON[slugStatus]}</span>
        </div>
        {slugStatus === "ok" && !liveErrs.slug && (
          <span className="block text-xs font-medium text-emerald-600">الرابط متاح</span>
        )}
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="الرقم الضريبي" optional error={touched.vat ? liveErrs.vat : undefined}>
          <input
            dir="ltr" value={vat}
            onChange={(e) => setVat(e.target.value)}
            onBlur={() => touch("vat")}
            placeholder="3xxxxxxxxxx3"
            className={`${inputBaseCls} ${touched.vat && liveErrs.vat ? inputToneCls.bad : inputToneCls.ok}`}
          />
        </Field>
        <Field label="السجل التجاري" error={touched.cr ? liveErrs.cr : undefined}>
          <input
            dir="ltr" value={cr}
            onChange={(e) => setCr(e.target.value)}
            onBlur={() => touch("cr")}
            placeholder="10xxxxxxxx"
            className={`${inputBaseCls} ${touched.cr && liveErrs.cr ? inputToneCls.bad : inputToneCls.ok}`}
          />
        </Field>
      </div>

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

      <Field label="عدد الأفرع المتوقع" error={touched.branches ? liveErrs.branches : undefined}>
        <input
          dir="ltr" type="number" min={1} max={100} value={branches}
          onChange={(e) => setBranches(e.target.value)}
          onBlur={() => touch("branches")}
          className={`${inputBaseCls} ${touched.branches && liveErrs.branches ? inputToneCls.bad : inputToneCls.ok}`}
        />
      </Field>

      <button
        type="button"
        role="switch"
        aria-checked={insurance}
        onClick={() => setInsurance((v) => !v)}
        className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3 text-right transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 ${
          insurance ? "border-indigo-300 bg-indigo-50/70" : "border-blue-100 bg-blue-50/50 hover:border-blue-200"
        }`}
      >
        <span>
          <span className="block text-[13px] font-semibold text-slate-800">المحل يتعامل مع شركات التأمين</span>
          <span className="mt-0.5 block text-xs text-slate-500">هنفعّل لك ربط المطالبات والموافقات</span>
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
          <SubmitButton loading={isPending} label="التالي" />
        </div>
        <BackButton onClick={onBack} />
      </div>
    </form>
  );
}
