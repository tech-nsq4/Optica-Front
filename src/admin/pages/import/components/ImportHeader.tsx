import { Upload } from "lucide-react";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function ImportHeader() {
  return (
    <div
      className="rounded-2xl bg-white px-6 py-6 mb-5 border border-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
          <Upload className="h-6 w-6 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">استيراد المنتجات</h1>
          <p className="text-sm text-slate-500">
            رفع ملف CSV لإضافة منتجات متعددة دفعة واحدة
          </p>
        </div>
      </div>
    </div>
  );
}
