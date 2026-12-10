import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ChevronLeft, AlertTriangle, Monitor, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "./eyeExamsData";
import { RxGrid } from "./components/RxGrid";
import { PreviousRxCard } from "./components/PreviousRxCard";
import { SelField, CustomerInfoCard } from "./components/NewExamFormFields";
import { usePrescriptionCreateContext, useCreatePrescription } from "@/admin/hooks/usePrescriptions";
import { useCustomers } from "@/admin/hooks/useCustomers";
import { prescriptionsService } from "@/admin/services/prescriptions.service";
import { useNewExamForm } from "./hooks/useNewExamForm";
import { validateExamForm, buildExamPayload } from "./helpers/examValidation";

type AfterSave = "view" | "sale" | "print";

export function EyeExamNewPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const { data: customersData } = useCustomers({ per_page: 100 });
  const customers = customersData?.data.customers ?? [];

  const form = useNewExamForm(undefined);

  const { data: contextData, isLoading: contextLoading } = usePrescriptionCreateContext(form.customerId);
  const context = contextData?.data;

  const createMut = useCreatePrescription();

  function handleSave(status: "draft" | "final", after: AfterSave = "view") {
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
      false,
      "",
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
      form.showNear
    );

    createMut.mutate(payload, {
      onSuccess: async (response) => {
        const id = response.data.prescription.id;

        if (after === "print") {
          try {
            const res: any = await prescriptionsService.print(id);
            const blob: Blob = res instanceof Blob ? res : res?.data;
            if (blob) {
              const url = URL.createObjectURL(blob);
              window.open(url, "_blank");
            }
          } catch {
            // ignore
          }
        }

        navigate(`/admin/eye-exams/${id}`);
      },
    });
  }

  // ─── Options ────────────────────────────────────────────────────────────────

  const customerOptions = [
    { value: "0", label: "اختر العميل..." },
    ...customers.map((c) => ({
      value: String(c.id),
      label: `${c.name} · ${c.phone}`,
    })),
  ];

  // Filter examiners only - look for specific roles
  const filteredExaminers =
    context?.examiners.filter((e) => {
      const title = (e.title ?? "").toLowerCase();
      // Common optometrist/examiner titles in Arabic and English
      return (
        title.includes("أخصائ") ||
        title.includes("اخصائ") ||
        title.includes("فاحص") ||
        title.includes("examiner") ||
        title.includes("optometrist") ||
        title.includes("optician") ||
        title.includes("specialist")
      );
    }) ?? [];

  // If filtering resulted in empty list, check if we should show all
  // For now, we prefer to show filtered list only (examiners)
  const examinerList = filteredExaminers.length > 0 ? filteredExaminers : [];

  const finalExaminerOptions = [
    { value: "0", label: "اختر الأخصائي..." },
    ...examinerList.map((e) => ({ value: String(e.id), label: `${e.name}${e.title ? ` - ${e.title}` : ''}` })),
  ];

  const displayExaminerOptions = finalExaminerOptions;

  return (
    <div className="p-6 w-full" dir="rtl">
      {/* Header */}
      <div className="rounded-2xl bg-white px-6 pt-5 pb-5 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
          <Link to="/admin/eye-exams" className="hover:text-indigo-500 transition">
            فحوصات النظر
          </Link>
          <ChevronLeft className="h-3 w-3" />
          <span className="font-semibold text-slate-600">فحص جديد</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-800">فحص جديد</h1>
        {context?.appointment ? (
          <p className="text-xs text-slate-400 mt-1">فحص من موعد محجوز</p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Form */}
        <div className="lg:col-span-2 order-2 lg:order-1">
          <div className="rounded-2xl bg-white p-6" style={{ boxShadow: SHADOW }}>
            {/* Customer + Doctor + Date */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <SelField
                label="العميل"
                required
                value={String(form.customerId)}
                onChange={form.setCustomerId}
                options={customerOptions}
              />
              <SelField
                label="الأخصائي"
                required
                value={String(form.examinerId)}
                onChange={(v) => form.setExaminerId(Number(v))}
                options={displayExaminerOptions}
              />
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
            <div className="mb-5">
              <label className="block text-sm font-semibold text-slate-700 mb-3 text-right">نوع الوصفة</label>
              <div className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white p-1.5 w-fit" dir="rtl">
                {(["distance", "reading", "both"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => form.setExamType(t)}
                    className={cn(
                      "rounded-lg px-5 py-2.5 text-sm font-bold transition-all cursor-pointer whitespace-nowrap",
                      form.examType === t
                        ? "bg-indigo-600 text-white shadow-md"
                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    {{ distance: "بُعد", reading: "قراءة", both: "بُعد + قراءة" }[t]}
                  </button>
                ))}
              </div>
            </div>

            {/* القياسات */}
            <div className="mb-5">
              <h3 className="text-sm font-bold text-slate-700 mb-3 text-right">القياسات</h3>
              <RxGrid
                od={form.od}
                os={form.os}
                onOd={(f, v) => form.setOd((r) => ({ ...r, [f]: v }))}
                onOs={(f, v) => form.setOs((r) => ({ ...r, [f]: v }))}
                onCopy={form.copyPrev}
                axisError={form.axisError}
              />
            </div>

            {/* PD */}
            <div className="mb-5">
              <div className="grid grid-cols-3 gap-4" dir="rtl">
                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">
                    PD بعيد (mm) <span className="text-red-500 mr-0.5">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={form.pdFar}
                    onChange={(e) => form.setPdFar(e.target.value)}
                    dir="ltr"
                    placeholder="64"
                    className={cn(
                      "w-full rounded-xl border bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none focus:bg-white focus:ring-2 transition text-center font-medium",
                      form.pdFarMissing
                        ? "border-red-300 focus:border-red-400 focus:ring-red-200"
                        : "border-slate-200 focus:border-indigo-400 focus:ring-indigo-200"
                    )}
                  />
                  {form.pdFarMissing && <p className="text-xs text-red-500 mt-1.5 text-right">هذا الحقل مطلوب</p>}
                </div>

                {form.showNear && (
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">
                      PD قريب (mm)
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={form.pdNear}
                      onChange={(e) => form.setPdNear(e.target.value)}
                      dir="ltr"
                      placeholder="60"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-200 transition text-center font-medium"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2 text-right">
                ملاحظات وتوصيات الأخصائي
              </label>
              <textarea
                value={form.notes}
                onChange={(e) => form.setNotes(e.target.value)}
                rows={4}
                placeholder="ملاحظات إضافية..."
                className="w-full rounded-xl border-2 border-slate-200 bg-white p-4 text-sm text-slate-700 font-medium outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition resize-none text-right leading-relaxed placeholder:text-slate-400"
              />
            </div>

            {/* Disclaimer */}
            <div className="flex items-start gap-3 rounded-xl bg-amber-50 border-2 border-amber-200 px-5 py-4 mb-6">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
              <p className="text-sm text-amber-800 text-right leading-relaxed font-medium">
                النظام <strong className="font-bold">لا يشخِّص</strong> ولا يقترح قيماً. القيم يدخلها الأخصائي المرخَّص ويتحمل مسؤوليتها.
              </p>
            </div>

            {/* Errors */}
            {(formError || createMut.error) && (
              <div className="mb-5 rounded-xl bg-red-50 border-2 border-red-200 px-5 py-4 text-sm text-red-700 font-medium">
                {formError ??
                  (createMut.error instanceof Error ? createMut.error.message : "حدث خطأ")}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center gap-3 flex-row-reverse pt-2 border-t border-slate-100">
              <button
                onClick={() => handleSave("final", "sale")}
                disabled={createMut.isPending}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {createMut.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Monitor className="h-4 w-4" />
                )}
                حفظ وبدء البيع
              </button>
              <button
                onClick={() => handleSave("final", "print")}
                disabled={createMut.isPending}
                className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                حفظ وطباعة الوصفة
              </button>
              <button
                onClick={() => handleSave("final", "view")}
                disabled={createMut.isPending}
                className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                حفظ الوصفة
              </button>
              <button
                onClick={() => handleSave("draft", "view")}
                disabled={createMut.isPending}
                className="text-sm font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg px-4 py-3 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                حفظ كمسودة
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4 lg:col-span-1 order-1 lg:order-2">
          {contextLoading && form.customerId ? (
            <div className="flex items-center justify-center rounded-2xl bg-white p-8" style={{ boxShadow: SHADOW }}>
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          ) : (
            <>
              {context?.previous && <PreviousRxCard exam={context.previous} />}
              {context?.customer && <CustomerInfoCard customer={context.customer} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}