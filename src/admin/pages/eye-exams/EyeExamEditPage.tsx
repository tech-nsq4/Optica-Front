import { useNavigate, Link, useParams } from "react-router-dom";
import { ChevronLeft, AlertTriangle, Loader2 } from "lucide-react";
import { SHADOW } from "./eyeExamsData";
import { CustomerInfoCard } from "./components/NewExamFormFields";
import {
  ExamTypeSelect,
  Measurements,
  PDFields,
  NotesField,
  AmendReasonField,
} from "./components/ExamFormFields";
import { usePrescription, useUpdatePrescription, useAmendPrescription } from "@/admin/hooks/usePrescriptions";
import { useExamForm } from "./hooks/useExamForm";
import { validateExamForm, buildExamPayload } from "./helpers/examValidation";
import { useState } from "react";

export function EyeExamEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: prescriptionData, isLoading } = usePrescription(Number(id));
  const prescription = prescriptionData?.data.prescription;

  const form = useExamForm(prescription);
  const [formError, setFormError] = useState<string | null>(null);

  const updateMut = useUpdatePrescription();
  const amendMut = useAmendPrescription();

  function handleSave(status: "draft" | "final") {
    form.setSubmitted(true);
    setFormError(null);

    const error = validateExamForm(
      form.customerId,
      form.examinerId,
      form.branchId,
      form.axisError,
      form.pdFar,
      form.pdNear,
      form.od,
      form.os,
      status,
      prescription?.status === "final",
      form.amendReason,
      form.isCylAxisMismatch
    );

    if (error) {
      setFormError(error);
      return;
    }

    const payload = buildExamPayload(
      form.customerId,
      form.examinerId,
      form.branchId,
      form.examType,
      form.examDate,
      form.od,
      form.os,
      form.pdFar,
      form.pdNear,
      form.notes,
      status,
      form.showNear,
      prescription?.status === "final" ? form.amendReason : undefined
    );

    const mutation = prescription?.status === "final" ? amendMut : updateMut;

    mutation.mutate(
      { id: Number(id), payload },
      {
        onSuccess: (response) => {
          const newId = response.data.prescription.id;
          navigate(`/admin/eye-exams/${newId}`);
        },
      }
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!prescription) {
    return (
      <div className="flex h-64 items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-sm text-slate-400 mb-3">الفحص غير موجود</p>
          <button
            onClick={() => navigate("/admin/eye-exams")}
            className="text-indigo-500 text-sm hover:underline cursor-pointer"
          >
            العودة للفحوصات
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 w-full" dir="rtl">
      {/* Header */}
      <div className="rounded-2xl bg-white px-6 pt-5 pb-5 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
          <Link to="/admin/eye-exams" className="hover:text-indigo-500 transition">
            فحوصات النظر
          </Link>
          <ChevronLeft className="h-3 w-3" />
          <Link to={`/admin/eye-exams/${id}`} className="hover:text-indigo-500 transition">
            {prescription.customer?.name}
          </Link>
          <ChevronLeft className="h-3 w-3" />
          <span className="font-semibold text-slate-600">تعديل</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-800">تعديل فحص {prescription.customer?.name}</h1>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Form */}
        <div className="lg:col-span-2 order-2 lg:order-1">
          <div className="rounded-2xl bg-white p-6" style={{ boxShadow: SHADOW }}>
            {/* Customer + Doctor + Date */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2 text-right">
                  العميل <span className="text-red-500 mr-0.5">*</span>
                </label>
                <input
                  type="text"
                  value={prescription.customer?.name ?? ""}
                  disabled
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 font-medium cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2 text-right">
                  الأخصائي <span className="text-red-500 mr-0.5">*</span>
                </label>
                <input
                  type="text"
                  value={prescription.examiner?.name ?? ""}
                  disabled
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 font-medium cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2 text-right">
                  تاريخ الفحص
                </label>
                <input
                  type="date"
                  value={form.examDate}
                  onChange={(e) => form.setExamDate(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 font-medium outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition"
                />
              </div>
            </div>

            {/* نوع الوصفة */}
            <ExamTypeSelect examType={form.examType} onChange={form.setExamType} />

            {/* القياسات */}
            <Measurements
              od={form.od}
              os={form.os}
              onOd={(f, v) => form.setOd((r) => ({ ...r, [f]: v }))}
              onOs={(f, v) => form.setOs((r) => ({ ...r, [f]: v }))}
              axisError={form.axisError}
            />

            {/* PD */}
            <PDFields
              pdFar={form.pdFar}
              onPdFarChange={form.setPdFar}
              pdNear={form.pdNear}
              onPdNearChange={form.setPdNear}
              showNear={form.showNear}
              pdFarMissing={form.pdFarMissing}
            />

            {/* Notes */}
            <NotesField notes={form.notes} onChange={form.setNotes} />

            {/* Amend Reason - Only for final prescriptions */}
            {prescription?.status === "final" && (
              <AmendReasonField
                amendReason={form.amendReason}
                onChange={form.setAmendReason}
                submitted={form.submitted}
              />
            )}

            {/* Disclaimer */}
            <div className="flex items-start gap-3 rounded-xl bg-amber-50 border-2 border-amber-200 px-5 py-4 mb-6">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
              <p className="text-sm text-amber-800 text-right leading-relaxed font-medium">
                النظام <strong className="font-bold">لا يشخِّص</strong> ولا يقترح قيماً. القيم يدخلها الأخصائي المرخَّص ويتحمل مسؤوليتها.
              </p>
            </div>

            {/* Amendment Notice for Final Prescriptions */}
            {prescription?.status === "final" && (
              <div className="flex items-start gap-3 rounded-xl bg-blue-50 border-2 border-blue-200 px-5 py-4 mb-6">
                <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                <p className="text-sm text-blue-800 text-right leading-relaxed font-medium">
                  هذه وصفة نهائية. عند الحفظ، سيتم <strong className="font-bold">إنشاء نسخة معدلة جديدة</strong> والاحتفاظ بالوصفة الأصلية للسجلات الطبية.
                </p>
              </div>
            )}

            {/* Errors */}
            {(formError || updateMut.error || amendMut.error) && (
              <div className="mb-5 rounded-xl bg-red-50 border-2 border-red-200 px-5 py-4 text-sm text-red-700 font-medium">
                {formError ??
                  (updateMut.error instanceof Error ? updateMut.error.message : 
                   amendMut.error instanceof Error ? amendMut.error.message : "حدث خطأ")}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center gap-3 flex-row-reverse pt-2 border-t border-slate-100">
              <button
                onClick={() => handleSave("final")}
                disabled={updateMut.isPending || amendMut.isPending}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {(updateMut.isPending || amendMut.isPending) ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : null}
                حفظ التعديلات
              </button>
              <button
                onClick={() => navigate(`/admin/eye-exams/${id}`)}
                disabled={updateMut.isPending || amendMut.isPending}
                className="text-sm font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg px-4 py-3 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4 lg:col-span-1 order-1 lg:order-2">
          {prescription.customer && (
            <CustomerInfoCard
              customer={{
                id: prescription.customer.id,
                name: prescription.customer.name,
                phone: prescription.customer.phone,
                last_exam_at: prescription.examined_at,
              } as any}
            />
          )}
        </div>
      </div>
    </div>
  );
}
