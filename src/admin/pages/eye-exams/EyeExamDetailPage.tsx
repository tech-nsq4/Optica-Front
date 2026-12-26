import { useParams, useNavigate, Link } from "react-router-dom";
import { Monitor, Printer, Pencil, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { timeZoneForApiValue } from "@/shared/utils/date";
import { SHADOW } from "./eyeExamsData";
import { ExamCustomerCard, AfterExamCard, ActionsCard } from "./components/DetailComponents";
import { usePrescription } from "@/admin/hooks/usePrescriptions";

type Eye = {
  sph: number | null;
  cyl: number | null;
  axis: number | null;
  add: number | null;
};

// الترتيب هنا من الشمال لليمين لأن الجدول LTR
const EYE_COLS: { key: keyof Eye; label: string }[] = [
  { key: "sph", label: "SPH" },
  { key: "cyl", label: "CYL" },
  { key: "axis", label: "AXIS" },
  { key: "add", label: "ADD" },
];

function fmtValue(key: keyof Eye, v?: number | null) {
  if (v === null || v === undefined) return "—";
  if (key === "axis") return `${v}°`;
  return `${v > 0 ? "+" : ""}${v.toFixed(2)}`;
}

function EyeRow({
  label,
  sub,
  eye,
  tone,
}: {
  label: string;
  sub: string;
  eye?: Eye | null;
  tone: "indigo" | "sky";
}) {
  return (
    <tr className="border-t border-slate-100">
      <td
        className={cn(
          "px-4 py-4 text-left whitespace-nowrap border-r-2",
          tone === "indigo"
            ? "bg-indigo-50/60 border-indigo-300"
            : "bg-sky-50/60 border-sky-300",
        )}
      >
        <p
          className={cn(
            "text-sm font-extrabold",
            tone === "indigo" ? "text-indigo-700" : "text-sky-700",
          )}
        >
          {label}
        </p>
        <p className="text-[11px] text-slate-500" dir="rtl">
          {sub}
        </p>
      </td>
      {EYE_COLS.map((c) => {
        const v = eye?.[c.key];
        const empty = v === null || v === undefined;
        return (
          <td
            key={c.key}
            className={cn(
              "px-4 py-4 text-center font-mono text-base tabular-nums border-l border-slate-100",
              empty ? "text-slate-300" : "text-slate-800 font-semibold",
            )}
          >
            {fmtValue(c.key, v)}
          </td>
        );
      })}
    </tr>
  );
}

function RxTable({ od, os }: { od?: Eye | null; os?: Eye | null }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full border-collapse text-sm" dir="ltr">
        <thead>
          <tr className="bg-slate-50">
            <th className="px-4 py-3" />
            {EYE_COLS.map((c) => (
              <th
                key={c.key}
                className="px-4 py-3 text-center text-xs font-bold text-slate-500 tracking-wide border-l border-slate-200"
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <EyeRow label="OD" sub="العين اليمنى" eye={od} tone="indigo" />
          <EyeRow label="OS" sub="العين اليسرى" eye={os} tone="sky" />
        </tbody>
      </table>
    </div>
  );
}

export function EyeExamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading, error } = usePrescription(Number(id));
  const prescription = data?.data.prescription;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  if (error || !prescription) {
    return (
      <div className="flex h-64 items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-sm text-slate-400 mb-3">الفحص غير موجود</p>
          <button
            onClick={() => navigate("/eye-exams")}
            className="text-indigo-500 text-sm hover:underline cursor-pointer"
          >
            العودة للفحوصات
          </button>
        </div>
      </div>
    );
  }

  const isFinal = prescription.status === "final";
  const examDate = new Date(prescription.examined_at).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: timeZoneForApiValue(prescription.examined_at),
  });
  const examTime = new Date(prescription.created_at).toLocaleTimeString("ar-SA", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Riyadh",
  });
  const typeLabel =
    prescription.type === "distance"
      ? "بُعد"
      : prescription.type === "reading"
        ? "قراءة"
        : "بُعد + قراءة";

  return (
    <div className="p-5 w-full min-h-screen overflow-y-auto" dir="rtl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-5">
        <Link to="/eye-exams" className="hover:text-indigo-600 transition font-medium">
          فحوصات النظر
        </Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium">{prescription.customer?.name ?? "—"}</span>
        <span className="text-slate-300">/</span>
        <span className="font-semibold text-slate-700">{examDate}</span>
      </div>

      {/* Header */}
      <div
        className="rounded-2xl bg-white px-6 py-6 mb-6 border border-slate-100"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">
              فحص {prescription.customer?.name ?? "—"}
            </h1>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border",
                  isFinal
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200",
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    isFinal ? "bg-emerald-500" : "bg-amber-400",
                  )}
                />
                {isFinal ? "نهائية" : "مسودة"}
              </span>
              <span className="text-sm text-slate-500 font-medium">
                {examDate}، الساعة {examTime}
              </span>
              <span className="text-sm text-slate-300">•</span>
              <span className="text-sm text-slate-600 font-medium">
                {prescription.examiner?.name ?? "—"}
              </span>
              <span className="text-sm text-slate-300">•</span>
              <span className="text-sm text-slate-500">
                فرع {prescription.branch?.name ?? "—"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => navigate("/pos")}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95"
            >
              <Monitor className="h-4 w-4" />
              طلب نظارة
            </button>
            <button
              onClick={() => navigate(`/eye-exams/${prescription.id}/edit`)}
              className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer"
            >
              <Pencil className="h-4 w-4 text-slate-500" />
              تعديل
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer"
            >
              <Printer className="h-4 w-4 text-slate-500" />
              طباعة الوصفة
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Sidebar */}
        <div className="flex flex-col gap-4 lg:col-span-1">
          <ExamCustomerCard prescription={prescription} />
          <AfterExamCard />
          <ActionsCard prescription={prescription} />
        </div>

        {/* Main */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          <div
            className="rounded-2xl bg-white p-6 border border-slate-100"
            style={{ boxShadow: SHADOW }}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-800">الوصفة</h3>
              <span className="rounded-full bg-indigo-100 border border-indigo-200 px-4 py-1.5 text-xs font-bold text-indigo-700">
                {typeLabel}
              </span>
            </div>

            <RxTable od={prescription.od} os={prescription.os} />

            {prescription.pd_far != null && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 w-fit">
                <span className="text-sm text-slate-500">PD (بعيد)</span>
                <span className="text-base font-bold font-mono tabular-nums text-slate-800" dir="ltr">
                  {prescription.pd_far} mm
                </span>
              </div>
            )}

            {prescription.notes && (
              <div className="mt-5 rounded-xl bg-amber-50 border border-amber-200 px-5 py-4">
                <p className="text-xs font-bold text-amber-700 mb-2">
                  ملاحظات وتوصيات الأخصائي
                </p>
                <p className="text-sm text-amber-900 leading-relaxed font-medium">
                  {prescription.notes}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}