import { Plus, Download } from "lucide-react";
import { SHADOW } from "../customersData";

interface Props {
  totalCustomers?: number;
  onQuickAdd: () => void;
  onNewCustomer: () => void;
}

export function CustomersHeader({ totalCustomers, onQuickAdd, onNewCustomer }: Props) {
  return (
    <div className="rounded-2xl bg-white px-6 pt-5 pb-5 mb-5" style={{ boxShadow: SHADOW }}>
      <div className="flex items-start justify-between">
        <div className="text-right">
          <h1 className="text-2xl font-bold text-slate-800">العملاء</h1>
          <p className="text-xs text-slate-400 mt-1">
            {totalCustomers ? `${totalCustomers} عميلاً.` : "..."} ملف العميل ووصفاته مشتركة بين كل الفروع.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onQuickAdd}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            <Plus className="h-4 w-4 text-slate-400" />
            إضافة سريعة
          </button>
          <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
            <Download className="h-4 w-4 text-slate-400" />
            تصدير
          </button>
          <button
            onClick={onNewCustomer}
            className="flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-600 transition cursor-pointer active:scale-95"
          >
            <Plus className="h-4 w-4" />
            عميل جديد
          </button>
        </div>
      </div>
    </div>
  );
}
