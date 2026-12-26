import { ChevronLeft, Eye } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { SHADOW, type GlassesOrder } from "..";

interface RxTableProps {
  order: GlassesOrder;
}

// ترجمة نوع النظارة
const RX_TYPE_LABELS: Record<string, string> = {
  distance: "نظارة مسافات",
  near: "نظارة قراءة",
  progressive: "نظارة تقدمية (بايفوكال)",
  bifocal: "نظارة ثنائية البؤرة",
};

export function RxTable({ order }: RxTableProps) {
  const navigate = useNavigate();
  const rx = order.rx ?? [];
  const rxType = (order as any).rxType as string | undefined;

  const prescriptionId =
    (order as any).prescription_id ??
    (order as any).prescription?.id ??
    (order as any).prescriptionId ??
    null;

  const customerId =
    (order as any).customer_id ??
    (order as any).customer?.id ??
    null;

  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-slate-700 text-right">
            الوصفة المعتمدة للطلب
          </h3>
          {prescriptionId ? (
            <Link
              to={`/eye-exams/${prescriptionId}`}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition"
            >
              فحص #{prescriptionId}
            </Link>
          ) : rx.length > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-700">
              <Eye className="h-3 w-3" />
              رقم الفحص غير متوفر
            </span>
          ) : null}
        </div>
        {rxType && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
            <Eye className="h-3 w-3" />
            {order.prescriptionTypeLabel || RX_TYPE_LABELS[rxType] || rxType}
          </span>
        )}
      </div>
      
      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full text-center text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="w-12 px-4 py-2.5 text-xs font-bold text-slate-400" />
              {["SPH", "CYL", "AXIS", "ADD", "VA"].map((h) => (
                <th key={h} className="px-4 py-2.5 text-xs font-bold text-slate-500">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rx.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center">
                  <p className="text-sm text-slate-400 mb-1">لا توجد وصفة مسجلة</p>
                  <p className="text-xs text-slate-300">الطلب لم يُربط بوصفة طبية بعد</p>
                </td>
              </tr>
            ) : (
              rx.map((row) => (
                <tr key={row.eye} className="border-b border-slate-50 last:border-0">
                  <td className="px-4 py-3 text-xs font-bold text-slate-400">{row.eye}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                    {row.sph}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{row.cyl}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{row.axis}</td>
                  <td className="px-4 py-3 text-sm text-slate-400">{row.add}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{row.va}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <span>
            PD: <bdi className="font-semibold text-slate-600">{order.pd || "—"}</bdi>
            {(order.prescriptionPdRight || order.prescriptionPdLeft) && (
              <span className="ms-1">
                ({order.prescriptionPdRight || "—"} / {order.prescriptionPdLeft || "—"})
              </span>
            )}
          </span>
          <span className="text-slate-300">·</span>
          <span className="font-medium text-slate-600">{order.doctor || "—"}</span>
          <span className="text-slate-300">·</span>
          <span>{order.prescriptionExaminedAt || order.createdDate || "—"}</span>
        </div>
        <button
          type="button"
          onClick={() => customerId && navigate(`/customers/${customerId}`)}
          disabled={!customerId}
          className="text-xs text-indigo-500 hover:text-indigo-600 transition cursor-pointer flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ملف العميل <ChevronLeft className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
