import { cn } from "@/shared/lib/utils";
import { RxGrid, type RxRow } from "./RxGrid";

interface ExamTypeSelectProps {
  examType: "distance" | "reading" | "both";
  onChange: (type: "distance" | "reading" | "both") => void;
}

export function ExamTypeSelect({ examType, onChange }: ExamTypeSelectProps) {
  return (
    <div className="mb-5">
      <label className="block text-sm font-semibold text-slate-700 mb-3 text-right">نوع الوصفة</label>
      <div className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white p-1.5 w-fit" dir="rtl">
        {(["distance", "reading", "both"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onChange(t)}
            className={cn(
              "rounded-lg px-5 py-2.5 text-sm font-bold transition-all cursor-pointer whitespace-nowrap",
              examType === t
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
            )}
          >
            {{ distance: "بُعد", reading: "قراءة", both: "بُعد + قراءة" }[t]}
          </button>
        ))}
      </div>
    </div>
  );
}

interface MeasurementsProps {
  od: RxRow;
  os: RxRow;
  onOd: (field: keyof RxRow, value: string) => void;
  onOs: (field: keyof RxRow, value: string) => void;
  axisError: boolean;
}

export function Measurements({ od, os, onOd, onOs, axisError }: MeasurementsProps) {
  return (
    <div className="mb-5">
      <h3 className="text-sm font-bold text-slate-700 mb-3 text-right">القياسات</h3>
      <RxGrid od={od} os={os} onOd={onOd} onOs={onOs} axisError={axisError} />
    </div>
  );
}

interface PDFieldsProps {
  pdFar: string;
  onPdFarChange: (value: string) => void;
  pdNear: string;
  onPdNearChange: (value: string) => void;
  showNear: boolean;
  pdFarMissing: boolean;
}

export function PDFields({
  pdFar,
  onPdFarChange,
  pdNear,
  onPdNearChange,
  showNear,
  pdFarMissing,
}: PDFieldsProps) {
  return (
    <div className="mb-6">
      <div className="grid grid-cols-3 gap-4" dir="rtl">
        <div className="col-span-1">
          <label className="block text-sm font-semibold text-slate-700 mb-2 text-right">
            PD بعيد (mm) <span className="text-red-500 mr-0.5">*</span>
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={pdFar}
            onChange={(e) => onPdFarChange(e.target.value)}
            dir="ltr"
            placeholder="64"
            className={cn(
              "w-full rounded-xl border-2 bg-white px-4 py-3 text-sm text-slate-700 font-medium outline-none focus:ring-2 transition text-center",
              pdFarMissing
                ? "border-red-300 focus:border-red-400 focus:ring-red-200"
                : "border-slate-200 focus:border-indigo-400 focus:ring-indigo-200"
            )}
          />
          {pdFarMissing && <p className="text-xs text-red-500 mt-1.5 text-right">هذا الحقل مطلوب</p>}
        </div>

        {showNear && (
          <div className="col-span-1">
            <label className="block text-sm font-semibold text-slate-700 mb-2 text-right">
              PD قريب (mm)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={pdNear}
              onChange={(e) => onPdNearChange(e.target.value)}
              dir="ltr"
              placeholder="60"
              className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 font-medium outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 transition text-center"
            />
          </div>
        )}
      </div>
    </div>
  );
}

interface NotesFieldProps {
  notes: string;
  onChange: (value: string) => void;
}

export function NotesField({ notes, onChange }: NotesFieldProps) {
  return (
    <div className="mb-6">
      <label className="block text-sm font-semibold text-slate-700 mb-2 text-right">
        ملاحظات وتوصيات الأخصائي
      </label>
      <textarea
        value={notes}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder="ملاحظات إضافية..."
        className="w-full rounded-xl border-2 border-slate-200 bg-white p-4 text-sm text-slate-700 font-medium outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition resize-none text-right leading-relaxed placeholder:text-slate-400"
      />
    </div>
  );
}

interface AmendReasonFieldProps {
  amendReason: string;
  onChange: (value: string) => void;
  submitted: boolean;
}

export function AmendReasonField({ amendReason, onChange, submitted }: AmendReasonFieldProps) {
  return (
    <div className="mb-6">
      <label className="block text-sm font-semibold text-slate-700 mb-2 text-right">
        سبب التعديل <span className="text-red-500 mr-0.5">*</span>
      </label>
      <textarea
        value={amendReason}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        placeholder="مثال: تصحيح خطأ في القياس، تحديث بناءً على فحص إضافي..."
        className={cn(
          "w-full rounded-xl border-2 bg-white p-4 text-sm text-slate-700 font-medium outline-none focus:ring-2 transition resize-none text-right leading-relaxed placeholder:text-slate-400",
          submitted && !amendReason.trim()
            ? "border-red-300 focus:border-red-400 focus:ring-red-200"
            : "border-slate-200 focus:border-indigo-400 focus:ring-indigo-100"
        )}
      />
      {submitted && !amendReason.trim() && (
        <p className="text-xs text-red-500 mt-1.5 text-right">هذا الحقل مطلوب</p>
      )}
    </div>
  );
}
