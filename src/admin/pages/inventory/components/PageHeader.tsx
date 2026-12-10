import { ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function PageHeader() {
  return (
    <div
      className="rounded-2xl bg-white px-6 pt-6 pb-6 mb-6"
      style={{ boxShadow: SHADOW }}
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <Link
          to="/admin/inventory"
          className="hover:text-indigo-600 transition font-medium cursor-pointer"
        >
          الأصناف والأرصدة
        </Link>
        <ChevronLeft className="h-4 w-4 text-slate-300" />
        <span className="font-semibold text-slate-700">صنف جديد</span>
      </div>

      {/* Title */}
      <h1 className="text-2xl font-bold text-slate-800 mb-2">صنف جديد</h1>
      <p className="text-sm text-slate-500 leading-relaxed">
        الحقول تتغير حسب الفئة. هذا مثال لإطار.
      </p>
    </div>
  );
}
