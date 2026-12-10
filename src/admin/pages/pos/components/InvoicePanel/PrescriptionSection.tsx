import { useState } from "react";
import { ChevronDown, Check, Eye } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useNavigate } from "react-router-dom";
import type { Prescription } from "@/admin/services/prescriptions.service";
import { labelCls } from "./helpers/constants";
import { warnCls, formatPrescriptionSummary } from "./helpers/utils";

interface Props {
  customerId: number | null;
  prescriptionId: number | null;
  setPrescriptionId: (id: number | null) => void;
  prescriptions: Prescription[];
  needsPrescription: boolean;
}

export function PrescriptionSection({
  customerId,
  prescriptionId,
  setPrescriptionId,
  prescriptions,
  needsPrescription,
}: Props) {
  const [showPrescriptions, setShowPrescriptions] = useState(false);
  const navigate = useNavigate();
  
  const selectedPrescription = prescriptions.find(rx => rx.id === prescriptionId) ?? null;

  return (
    <div className="relative">
      <span className={labelCls}>
        وصفة النظر المرتبطة {needsPrescription && <span className="text-red-500">*</span>}
      </span>
      <button
        onClick={() => setShowPrescriptions(v => !v)}
        disabled={!customerId}
        className={cn(
          "flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 cursor-pointer transition disabled:cursor-not-allowed disabled:opacity-50",
          showPrescriptions && "border-indigo-500 ring-2 ring-indigo-100",
          warnCls(needsPrescription && !prescriptionId)
        )}
      >
        <span className={cn(!prescriptionId && "text-slate-400")}>
          {prescriptionId
            ? `فحص #${prescriptionId}${
                selectedPrescription
                  ? ` - ${new Date(selectedPrescription.examined_at).toLocaleDateString("ar-SA")}`
                  : ""
              }`
            : customerId
            ? "اختر فحص النظر..."
            : "اختر عميلاً أولاً"}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-slate-400 transition-transform",
            showPrescriptions && "rotate-180"
          )}
        />
      </button>

      {showPrescriptions && customerId && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-lg border border-slate-800 bg-white p-1 shadow-lg">
          {prescriptions.length === 0 ? (
            <div className="p-4 text-center">
              <p className="text-xs text-slate-500 mb-3">لا يوجد فحص نهائي لهذا العميل</p>
              <button
                onClick={() => navigate(`/admin/eye-exams/new?customer_id=${customerId}`)}
                className="flex items-center gap-1.5 mx-auto text-xs font-bold text-indigo-700 hover:text-indigo-600 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                إضافة فحص جديد
              </button>
            </div>
          ) : (
            prescriptions.map(rx => (
              <button
                key={rx.id}
                onClick={() => {
                  setPrescriptionId(rx.id);
                  setShowPrescriptions(false);
                }}
                className={cn(
                  "flex w-full flex-col items-start gap-1 rounded-md px-3 py-2 text-xs cursor-pointer",
                  prescriptionId === rx.id
                    ? "bg-indigo-50 text-indigo-800"
                    : "hover:bg-slate-50 text-slate-700"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-bold">فحص #{rx.id}</span>
                  {prescriptionId === rx.id && <Check className="h-3.5 w-3.5" />}
                </div>
                <span className="text-[11px] text-slate-500">
                  {new Date(rx.examined_at).toLocaleDateString("ar-SA", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                  {" • "}
                  {new Date(rx.examined_at).toLocaleTimeString("ar-SA", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span className="text-[11px] text-slate-600 font-mono" dir="ltr">
                  {formatPrescriptionSummary(rx)}
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {selectedPrescription && (
        <div className="mt-2 rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-2 text-[11px]">
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold text-indigo-800">ملخص الوصفة</span>
            <span className="text-indigo-600">PD: {selectedPrescription.pd_far ?? "—"}</span>
          </div>
          <div className="font-mono text-indigo-700" dir="ltr">
            {formatPrescriptionSummary(selectedPrescription)}
          </div>
        </div>
      )}
    </div>
  );
}
