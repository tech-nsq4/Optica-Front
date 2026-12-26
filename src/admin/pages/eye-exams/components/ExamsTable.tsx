import { useNavigate } from "react-router-dom";
import { cn } from "@/shared/lib/utils";
import { timeZoneForApiValue } from "@/shared/utils/date";
import { SHADOW } from "../eyeExamsData";
import type { Prescription } from "@/admin/services/prescriptions.service";

function StatusBadge({ status }: { status: "draft" | "final" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        status === "final"
          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
          : "bg-amber-50 text-amber-700 border border-amber-200",
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "final" ? "bg-emerald-500" : "bg-amber-400",
        )}
      />
      {status === "final" ? "نهائية" : "مسودة"}
    </span>
  );
}

type Eye = {
  sph: number | null;
  cyl: number | null;
  axis: number | null;
  add: number | null;
};

// الجدول RTL، فالترتيب معكوس عشان يتعرض بصريًا من الشمال لليمين: SPH CYL AXIS ADD
const EYE_COLS: { key: keyof Eye; label: string }[] = [
  { key: "add", label: "ADD" },
  { key: "axis", label: "AXIS" },
  { key: "cyl", label: "CYL" },
  { key: "sph", label: "SPH" },
];

function fmtValue(key: keyof Eye, v?: number | null) {
  if (v === null || v === undefined) return "—";
  if (key === "axis") return `${v}°`;
  return `${v > 0 ? "+" : ""}${v.toFixed(2)}`;
}

function EyeCells({ eye }: { eye?: Eye | null }) {
  return (
    <>
      {EYE_COLS.map((c, i) => {
        const v = eye?.[c.key];
        const empty = v === null || v === undefined;
        return (
          <td
            key={c.key}
            dir="ltr"
            className={cn(
              "px-2 py-3 text-center font-mono text-xs tabular-nums whitespace-nowrap",
              empty ? "text-slate-300" : "text-slate-700",
              // خط فاصل سميك بعد آخر عمود في المجموعة (الشمال في RTL)
              i === EYE_COLS.length - 1
                ? "border-l-2 border-slate-200"
                : "border-l border-slate-100",
            )}
          >
            {fmtValue(c.key, v)}
          </td>
        );
      })}
    </>
  );
}

interface Props {
  exams: Prescription[];
  total: number;
  page: number;
  pageCount: number;
  onPage: (p: number) => void;
}

const TH = "px-3 py-3 text-xs font-semibold text-slate-400 whitespace-nowrap border-l border-slate-200";
const TH_SUB = "px-2 py-2 text-[10px] font-semibold text-slate-500 text-center border-l border-slate-200";

export function ExamsTable({ exams, total, page, pageCount, onPage }: Props) {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm border-collapse" dir="rtl">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th rowSpan={2} className={TH}>العميل</th>
              <th rowSpan={2} className={TH}>التاريخ</th>
              <th rowSpan={2} className={TH}>الأخصائي</th>
              <th rowSpan={2} className={TH}>النوع</th>
              <th
                colSpan={4}
                className="px-3 py-2 text-center text-xs font-bold text-indigo-600 border-l-2 border-slate-200 bg-indigo-50/60"
              >
                OD (العين اليمنى)
              </th>
              <th
                colSpan={4}
                className="px-3 py-2 text-center text-xs font-bold text-sky-600 border-l-2 border-slate-200 bg-sky-50/60"
              >
                OS (العين اليسرى)
              </th>
              <th rowSpan={2} className={TH}>PD</th>
              <th rowSpan={2} className="px-3 py-3 text-xs font-semibold text-slate-400 whitespace-nowrap">
                الحالة
              </th>
            </tr>
            <tr className="border-b-2 border-slate-200 bg-slate-50">
              {[...EYE_COLS, ...EYE_COLS].map((c, i) => (
                <th
                  key={`${c.key}-${i}`}
                  className={cn(TH_SUB, (i + 1) % 4 === 0 && "border-l-2")}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {exams.map((ex) => (
              <tr
                key={ex.id}
                className="border-b border-slate-100 hover:bg-slate-50 transition cursor-pointer"
                onClick={() => navigate(`/eye-exams/${ex.id}`)}
              >
                {/* العميل */}
                <td className="px-3 py-3 border-l border-slate-100">
                  <p className="font-semibold text-slate-800 whitespace-nowrap">
                    {ex.customer?.name ?? "—"}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono" dir="ltr">
                    {ex.customer?.phone ?? "—"}
                  </p>
                </td>

                {/* التاريخ */}
                <td className="px-3 py-3 whitespace-nowrap border-l border-slate-100">
                  <p className="text-sm font-semibold text-slate-700">
                    {new Date(ex.examined_at).toLocaleDateString("ar-SA", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      timeZone: timeZoneForApiValue(ex.examined_at),
                    })}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(ex.created_at).toLocaleTimeString("ar-SA", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Asia/Riyadh",
                    })}
                  </p>
                </td>

                {/* الأخصائي */}
                <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap border-l border-slate-100">
                  {ex.examiner?.name ?? "—"}
                </td>

                {/* النوع */}
                <td className="px-3 py-3 border-l border-slate-100 whitespace-nowrap">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {ex.type === "distance" ? "بُعد" : ex.type === "reading" ? "قراءة" : "بُعد + قراءة"}
                  </span>
                </td>

                {/* OD */}
                <EyeCells eye={ex.od} />

                {/* OS */}
                <EyeCells eye={ex.os} />

                {/* PD */}
                <td className="px-3 py-3 text-center text-xs font-mono tabular-nums text-slate-600 border-l border-slate-100">
                  {ex.pd_far ?? "—"}
                </td>

                {/* الحالة */}
                <td className="px-3 py-3">
                  <StatusBadge status={ex.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {exams.length === 0 && (
        <div className="flex h-28 items-center justify-center">
          <p className="text-sm text-slate-400">لا توجد نتائج</p>
        </div>
      )}

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="flex items-center justify-between px-6 py-3 border-t border-slate-100">
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPage(page - 1)}
              disabled={page === 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50 disabled:opacity-30 transition cursor-pointer"
            >
              <span className="text-xs">‹</span>
            </button>
            {Array.from({ length: Math.min(pageCount, 5) }, (_, i) => {
              let p = i + 1;
              if (pageCount > 5 && page > 3) {
                p = page - 2 + i;
                if (p > pageCount) p = pageCount - 4 + i;
              }
              return p;
            }).map((p) => (
              <button
                key={p}
                onClick={() => onPage(p)}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition cursor-pointer",
                  page === p
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50",
                )}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => onPage(page + 1)}
              disabled={page === pageCount}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50 disabled:opacity-30 transition cursor-pointer"
            >
              <span className="text-xs">›</span>
            </button>
          </div>
          <span className="text-xs text-slate-400">
            {total} فحص • صفحة {page} من {pageCount}
          </span>
        </div>
      )}
    </div>
  );
}