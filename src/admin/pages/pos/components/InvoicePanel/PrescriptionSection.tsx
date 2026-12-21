import { useState } from "react";
import { ChevronDown, Check, Eye, FilePlus2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useNavigate } from "react-router-dom";
import type { Prescription } from "@/admin/services/prescriptions.service";
import { labelCls } from "./helpers/constants";
import { formatPrescriptionSummary } from "./helpers/utils";

interface Props {
  customerId: number | null;
  prescriptionId: number | null;
  setPrescriptionId: (id: number | null) => void;
  prescriptions: Prescription[];
  needsPrescription: boolean;
}

const SH = "shadow-[0_1px_2px_rgba(15,23,42,.06),0_6px_18px_-6px_rgba(15,23,42,.16)]";
const POP = "shadow-[0_4px_8px_rgba(15,23,42,.06),0_24px_48px_-12px_rgba(15,23,42,.28)]";

const dateOf = (iso: string) =>
  new Date(iso).toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" });

export function PrescriptionSection({ customerId, prescriptionId, setPrescriptionId, prescriptions, needsPrescription }: Props) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const selected = prescriptions.find(rx => rx.id === prescriptionId) ?? null;
  const warn = needsPrescription && !prescriptionId && !!customerId;

  return (
    <div className="relative">
      <span className={labelCls}>
        وصفة النظر المرتبطة {needsPrescription && <span className="text-red-500">*</span>}
      </span>

      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        disabled={!customerId}
        className={cn(
          "flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2.5 text-right transition disabled:cursor-not-allowed disabled:opacity-55",
          SH,
          warn ? "bg-amber-50 ring-2 ring-amber-200" : "bg-white",
          open && "ring-2 ring-indigo-300"
        )}
      >
        <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", warn ? "bg-amber-100 text-amber-600" : "bg-indigo-50 text-indigo-600")}>
          <Eye className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          {prescriptionId ? (
            <>
              <span className="block text-sm font-bold text-slate-900">فحص #{prescriptionId}</span>
              {selected && <span className="block text-xs text-slate-500">{dateOf(selected.examined_at)}</span>}
            </>
          ) : (
            <span className={cn("block text-sm font-medium", warn ? "text-amber-700" : "text-slate-400")}>
              {customerId ? "اختر فحص النظر..." : "اختر عميلاً أولاً"}
            </span>
          )}
        </span>
        <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>

      {open && customerId && (
        <div className={cn("absolute inset-x-0 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-2xl bg-white p-2", POP)}>
          {prescriptions.length === 0 ? (
            <div className="px-3 py-5 text-center">
              <p className="mb-3 text-xs text-slate-500">لا يوجد فحص نهائي لهذا العميل</p>
              <button
                type="button"
                onClick={() => navigate(`/eye-exams/new?customer_id=${customerId}`)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                إضافة فحص جديد
              </button>
            </div>
          ) : (
            prescriptions.map(rx => (
              <button
                type="button"
                key={rx.id}
                onClick={() => {
                  setPrescriptionId(rx.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer flex-col gap-1 rounded-xl p-2.5 text-right transition",
                  prescriptionId === rx.id ? "bg-indigo-50" : "hover:bg-slate-50"
                )}
              >
                <span className="flex w-full items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">فحص #{rx.id}</span>
                  {prescriptionId === rx.id && <Check className="h-4 w-4 text-indigo-600" />}
                </span>
                <span className="text-[11px] text-slate-500">
                  {dateOf(rx.examined_at)} ·{" "}
                  {new Date(rx.examined_at).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}
                </span>
                <span className="font-mono text-[11px] text-slate-600" dir="ltr">
                  {formatPrescriptionSummary(rx)}
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {selected && (
        <div className={cn("mt-3 rounded-2xl bg-gradient-to-br from-indigo-50 to-white p-3", SH)}>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-800">ملخص الوصفة</span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-indigo-600 shadow-sm">
              PD {selected.pd_far ?? "—"}
            </span>
          </div>
          <p className="font-mono text-[11px] leading-5 text-indigo-700" dir="ltr">
            {formatPrescriptionSummary(selected)}
          </p>
        </div>
      )}
    </div>
  );
}