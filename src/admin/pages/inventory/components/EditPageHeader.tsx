import { ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function EditPageHeader({ name }: { name: string }) {
  return (
    <div
      className="rounded-2xl bg-white px-6 pt-5 pb-5 mb-5"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
        <Link
          to="/admin/inventory"
          className="hover:text-indigo-500 transition cursor-pointer"
        >
          الأصناف والأرصدة
        </Link>
        <ChevronLeft className="h-3 w-3" />
        <span className="font-semibold text-slate-600">تعديل صنف</span>
      </div>
      <h1 className="text-2xl font-bold text-slate-800">{name || "تعديل صنف"}</h1>
      <p className="text-sm text-slate-400 mt-1">
        تعديل بيانات الصنف. الرصيد يُعدَّل عبر الاستلام أو الجرد.
      </p>
    </div>
  );
}
