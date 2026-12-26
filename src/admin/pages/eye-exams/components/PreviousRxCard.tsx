import { SHADOW } from "../eyeExamsData";
import { timeZoneForApiValue } from "@/shared/utils/date";
import type { Prescription } from "@/admin/services/prescriptions.service";

interface Props { exam: Prescription; }

export function PreviousRxCard({ exam }: Props) {
  return (
    <div className="rounded-2xl bg-white p-5 border border-slate-100" style={{ boxShadow: SHADOW }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-slate-800">الوصفة السابقة</h3>
        <span className="text-xs font-medium text-slate-400">
          {new Date(exam.examined_at).toLocaleDateString("ar-SA", {
            timeZone: timeZoneForApiValue(exam.examined_at),
          })}
        </span>
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-center text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-3 py-2.5 text-xs font-bold text-slate-500 uppercase">SPH</th>
              <th className="px-3 py-2.5 text-xs font-bold text-slate-500 uppercase">CYL</th>
              <th className="px-3 py-2.5 text-xs font-bold text-slate-500 uppercase">AXIS</th>
              <th className="px-2 py-2.5 text-xs font-bold text-indigo-500 w-12" />
            </tr>
          </thead>
          <tbody className="bg-white">
            <tr className="border-b border-slate-100">
              <td className="px-3 py-2.5 text-sm font-mono font-medium text-slate-700">
                {exam.od?.sph?.toFixed(2) ?? "—"}
              </td>
              <td className="px-3 py-2.5 text-sm font-mono text-slate-600">
                {exam.od?.cyl?.toFixed(2) ?? "—"}
              </td>
              <td className="px-3 py-2.5 text-sm font-mono text-slate-600">
                {exam.od?.axis ? `${exam.od.axis}°` : "—"}
              </td>
              <td className="px-2 py-2.5 text-sm font-bold text-indigo-500">OD</td>
            </tr>
            <tr>
              <td className="px-3 py-2.5 text-sm font-mono font-medium text-slate-700">
                {exam.os?.sph?.toFixed(2) ?? "—"}
              </td>
              <td className="px-3 py-2.5 text-sm font-mono text-slate-600">
                {exam.os?.cyl?.toFixed(2) ?? "—"}
              </td>
              <td className="px-3 py-2.5 text-sm font-mono text-slate-600">
                {exam.os?.axis ? `${exam.os.axis}°` : "—"}
              </td>
              <td className="px-2 py-2.5 text-sm font-bold text-indigo-500">OS</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="text-slate-500 font-medium">{exam.examiner?.name ?? "—"}</span>
        <span className="text-slate-400">
          PD {exam.pd_far ?? "—"}
        </span>
      </div>
    </div>
  );
}
