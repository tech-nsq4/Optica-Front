import { Download, FileText, AlertCircle, Loader2 } from "lucide-react";
import type { ImportTemplate } from "@/admin/services/import.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

interface TemplateInfoProps {
  template: ImportTemplate | undefined;
  isLoading: boolean;
  onDownload: () => void;
}

export function TemplateInfo({ template, isLoading, onDownload }: TemplateInfoProps) {
  if (isLoading) {
    return (
      <div
        className="rounded-2xl bg-white p-6 border border-slate-100"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div
        className="rounded-2xl bg-white p-6 border border-slate-100"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex items-center justify-center h-64 text-sm text-slate-500">
          فشل تحميل بيانات القالب
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl bg-white p-6 border border-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-semibold text-slate-900">قالب الاستيراد</h2>
        </div>
        <button
          onClick={onDownload}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          <Download className="h-4 w-4" />
          تحميل القالب
        </button>
      </div>

      {/* Headers */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-2">الأعمدة المطلوبة:</h3>
        <div className="flex flex-wrap gap-2">
          {template.headers.map((header) => (
            <span
              key={header}
              className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-mono text-slate-700"
            >
              {header}
            </span>
          ))}
        </div>
      </div>

      {/* Sample */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-2">مثال:</h3>
        <div className="rounded-lg bg-slate-50 p-3 overflow-x-auto">
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200">
                {template.headers.map((header) => (
                  <th key={header} className="px-2 py-2 text-right text-slate-600 font-medium">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {template.sample.map((row, idx) => (
                <tr key={idx} className="border-b border-slate-100 last:border-0">
                  {row.map((cell, cellIdx) => (
                    <td key={cellIdx} className="px-2 py-2 text-slate-700">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes */}
      <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
        <div className="flex items-start gap-2 mb-2">
          <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <h3 className="text-sm font-semibold text-amber-900">ملاحظات مهمة:</h3>
        </div>
        <ul className="space-y-1.5 text-xs text-amber-800 mr-6">
          <li className="list-disc">
            <strong>التكلفة والسعر</strong> بالهللات (38000 = 380.00 ر.س)
          </li>
          <li className="list-disc">
            <strong>category_slug:</strong> frame | lens | contact | sunglass | accessory | service
          </li>
          <li className="list-disc">
            <strong>vat_category:</strong> S (قياسي) | Z (صفر) | E (معفى)
          </li>
          <li className="list-disc">
            <strong>branch_code + qty:</strong> اختياري. عند توفرهما معاً، يتم إضافة رصيد افتتاحي عند التأكيد
          </li>
          <li className="list-disc">
            ارفع ملف <strong>CSV بترميز UTF-8</strong>. يمكن حفظ XLSX كـ CSV من Excel
          </li>
        </ul>
      </div>
    </div>
  );
}
