import { useNavigate } from "react-router-dom";
import { Calendar, Pencil } from "lucide-react";
import { SHADOW } from "../eyeExamsData";
import type { Prescription } from "@/admin/services/prescriptions.service";

// ─── Rx Table ─────────────────────────────────────────────────────────────────

export function RxTable({ prescription }: { prescription: Prescription }) {
  const rows = [
    {
      eye: "OD",
      sph: prescription.od?.sph?.toFixed(2) ?? "—",
      cyl: prescription.od?.cyl?.toFixed(2) ?? "—",
      axis: prescription.od?.axis ? `${prescription.od.axis}°` : "—",
      add: prescription.od?.add?.toFixed(2) ?? "—",
    },
    {
      eye: "OS",
      sph: prescription.os?.sph?.toFixed(2) ?? "—",
      cyl: prescription.os?.cyl?.toFixed(2) ?? "—",
      axis: prescription.os?.axis ? `${prescription.os.axis}°` : "—",
      add: prescription.os?.add?.toFixed(2) ?? "—",
    },
  ];

  return (
    <div className="overflow-hidden rounded-xl border-2 border-slate-200">
      <table className="w-full text-center">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            <th className="px-5 py-3 text-sm font-bold text-slate-500 uppercase tracking-wide">SPH</th>
            <th className="px-5 py-3 text-sm font-bold text-slate-500 uppercase tracking-wide">CYL</th>
            <th className="px-5 py-3 text-sm font-bold text-slate-500 uppercase tracking-wide">AXIS</th>
            <th className="px-5 py-3 text-sm font-bold text-slate-500 uppercase tracking-wide">ADD</th>
            <th className="px-4 py-3 w-16" />
          </tr>
        </thead>
        <tbody className="bg-white">
          {rows.map(r => (
            <tr key={r.eye} className="border-b border-slate-100 last:border-0">
              <td className="px-5 py-4 text-base font-bold text-slate-800 font-mono">{r.sph}</td>
              <td className="px-5 py-4 text-base font-semibold text-slate-700 font-mono">{r.cyl}</td>
              <td className="px-5 py-4 text-base font-semibold text-slate-700 font-mono">{r.axis}</td>
              <td className="px-5 py-4 text-base font-semibold text-slate-600 font-mono">{r.add}</td>
              <td className="px-4 py-4 text-sm font-bold text-indigo-600">{r.eye}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Customer Card ────────────────────────────────────────────────────────────

export function ExamCustomerCard({ prescription }: { prescription: Prescription }) {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl bg-white p-6 border border-slate-100" style={{ boxShadow: SHADOW }}>
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-bold text-slate-800">العميل</h3>
        <button onClick={() => navigate(`/admin/customers/${prescription.customer_id}`)}
          className="text-sm text-indigo-600 hover:text-indigo-700 transition cursor-pointer font-bold">
          الملف
        </button>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-600 border-2 border-indigo-200">
          {prescription.customer?.name?.[0] ?? "؟"}
        </div>
        <div className="text-right flex-1">
          <p className="text-lg font-bold text-slate-800 mb-1">{prescription.customer?.name ?? "—"}</p>
          <p className="text-sm text-slate-500 font-mono" dir="ltr">{prescription.customer?.phone ?? "—"}</p>
        </div>
      </div>
    </div>
  );
}

// ─── After Exam Card ──────────────────────────────────────────────────────────

export function AfterExamCard() {
  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-3 text-right">بعد الفحص</h3>
      <p className="text-xs text-slate-400 text-right">لم تشترِ بعد</p>
    </div>
  );
}

// ─── Actions Card ─────────────────────────────────────────────────────────────

export function ActionsCard({ prescription }: { prescription: Prescription }) {
  const navigate = useNavigate();

  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-3 text-right">إجراءات</h3>
      <div className="flex flex-col gap-2">
        <button
          onClick={() => navigate(`/admin/appointments/new?customer_id=${prescription.customer_id}`)}
          className="flex items-center justify-end gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          <span>حجز موعد قادم</span>
          <Calendar className="h-4 w-4 text-slate-400" />
        </button>
        {prescription.status === "draft" && (
          <button
            onClick={() => navigate(`/admin/eye-exams/${prescription.id}/edit`)}
            className="flex items-center justify-end gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            <span>تعديل المسودة</span>
            <Pencil className="h-4 w-4 text-slate-400" />
          </button>
        )}
      </div>
    </div>
  );
}
