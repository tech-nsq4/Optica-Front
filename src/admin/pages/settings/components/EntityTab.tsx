import { useState, useEffect } from "react";
import { Field }       from "./shared/Field";
import { SectionCard } from "./shared/SectionCard";
import { SaveButton }  from "./shared/SaveButton";
import { useEntity, useUpdateEntity } from "@/admin/hooks/useSettings";
import { Loader2, AlertCircle } from "lucide-react";

export function EntityTab() {
  const { data, isLoading, isError } = useEntity();
  const updateEntity = useUpdateEntity();

  const [nameAr,   setNameAr]   = useState("");
  const [nameEn,   setNameEn]   = useState("");
  const [vatNum,   setVatNum]   = useState("");
  const [crNum,    setCrNum]    = useState("");
  const [activity, setActivity] = useState("");
  const [mohNum,   setMohNum]   = useState("");

  // Load data when available
  useEffect(() => {
    if (data?.data) {
      // السيرفر بيرجع organization (بعد تحديث الـ endpoint)
      const s = data.data.organization ?? data.data.subscriber;
      if (!s) return;
      setNameAr(s.name || "");
      setNameEn(s.name_en || "");
      setVatNum(s.vat_number || "");
      setCrNum(s.cr_number || "");
      setActivity(s.activity || "");
      setMohNum(s.moh_license || "");
    }
  }, [data]);

  const handleSave = () => {
    updateEntity.mutate({
      name: nameAr,
      name_en: nameEn || undefined,
      vat_number: vatNum || undefined,
      cr_number: crNum || undefined,
      activity: activity || undefined,
      moh_license: mohNum || undefined,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 flex items-start gap-2">
        <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
        <div className="text-sm text-red-600">
          <strong>خطأ:</strong> تعذر تحميل البيانات. يرجى المحاولة مرة أخرى أو التواصل مع الدعم الفني.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 rounded-lg bg-blue-50 border border-blue-200 px-4 py-3 flex items-start gap-2">
        <AlertCircle className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-sm text-blue-700">
          <strong>ملحوظة:</strong> بيانات المنشأة تظهر في جميع الفواتير والمستندات الرسمية.
          تأكد من مطابقتها لشهادة التسجيل في ضريبة القيمة المضافة.
        </div>
      </div>

      <SectionCard title="البيانات النظامية" hint="يجب أن تطابق شهادة التسجيل في ضريبة القيمة المضافة.">
        <div className="grid grid-cols-2 gap-4">
          <Field label="الاسم التجاري (عربي)" value={nameAr} onChange={setNameAr} required />
          <Field label="الاسم التجاري (إنجليزي)" value={nameEn} onChange={setNameEn} />
          <Field 
            label="الرقم الضريبي" 
            value={vatNum} 
            onChange={setVatNum} 
            required 
            hint={vatNum ? `${vatNum.length} رقماً، يبدأ بـ 3 وينتهي بـ 3` : "15 رقماً، يبدأ بـ 3 وينتهي بـ 3"} 
          />
          <Field label="السجل التجاري" value={crNum} onChange={setCrNum} required />
          <Field label="النشاط" value={activity} onChange={setActivity} />
          <Field label="رقم ترخيص وزارة الصحة (البصريات)" value={mohNum} onChange={setMohNum} />
        </div>
      </SectionCard>
      
      <div className="flex justify-start">
        <SaveButton 
          onClick={handleSave}
          loading={updateEntity.isPending}
          success={updateEntity.isSuccess}
        />
      </div>

      {updateEntity.isError && (
        <div className="mt-3 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
          {updateEntity.error instanceof Error
            ? updateEntity.error.message
            : "حدث خطأ أثناء الحفظ"}
        </div>
      )}
    </div>
  );
}
