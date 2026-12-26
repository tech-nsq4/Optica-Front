import { useState } from "react";
import { Download, FileSpreadsheet, Loader2, Upload, X } from "lucide-react";
import { purchasesService, type PurchaseLinePayload, type PurchaseLinesParseResponse } from "@/admin/services/purchases.service";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const formatSar = (halalas: number) => (halalas / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const messageOf = (error: unknown) => error instanceof Error ? error.message : "تعذر قراءة الملف.";

export function PurchaseLinesImportDialog({
  onClose,
  onImport,
}: {
  onClose: () => void;
  onImport: (lines: PurchaseLinePayload[], mode: "append" | "replace") => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<PurchaseLinesParseResponse["data"] | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState("");

  const selectFile = (nextFile: File | null) => {
    setError("");
    setResult(null);
    if (!nextFile) {
      setFile(null);
      return;
    }
    if (!/\.(xlsx|csv|txt)$/i.test(nextFile.name)) {
      setFile(null);
      setError("اختر ملف Excel بصيغة .xlsx أو ملف CSV/TXT.");
      return;
    }
    if (nextFile.size > MAX_FILE_BYTES) {
      setFile(null);
      setError("حجم الملف يجب ألا يتجاوز 5 ميجابايت.");
      return;
    }
    setFile(nextFile);
  };

  const parseFile = async () => {
    if (!file || isParsing) return;
    setIsParsing(true);
    setError("");
    setResult(null);
    try {
      const response = await purchasesService.parseLinesFile(file);
      setResult(response.data);
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setIsParsing(false);
    }
  };

  const downloadTemplate = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    setError("");
    try {
      const blob = await purchasesService.downloadLinesTemplate();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "purchase-lines-template.csv";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setIsDownloading(false);
    }
  };

  const importLines = (mode: "append" | "replace") => {
    if (!result?.lines.length) return;
    onImport(result.lines, mode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 md:p-6" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="purchase-import-title" className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" dir="rtl">
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 md:px-6">
          <div>
            <h2 id="purchase-import-title" className="text-lg font-bold text-slate-900">استيراد سطور فاتورة الشراء</h2>
            <p className="mt-1 text-sm text-slate-500">الملف يُحلّل فقط؛ راجع السطور ثم أضفها للفورم واحفظ الفاتورة كالمعتاد.</p>
          </div>
          <button type="button" aria-label="إغلاق" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
        </header>

        <div className="space-y-4 overflow-y-auto p-5 md:p-6">
          <div className="grid gap-3 md:grid-cols-[1fr_auto_auto] md:items-end">
            <label className="block text-sm font-semibold text-slate-700">ملف المورد
              <input type="file" accept=".xlsx,.csv,.txt" onChange={(event) => selectFile(event.target.files?.[0] ?? null)} className="mt-2 block w-full rounded-xl border border-slate-200 p-2 text-sm file:me-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:font-semibold file:text-indigo-700" />
            </label>
            <button type="button" onClick={downloadTemplate} disabled={isDownloading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
              {isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} تحميل نموذج
            </button>
            <button type="button" onClick={parseFile} disabled={!file || isParsing} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50">
              {isParsing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} تحليل الملف
            </button>
          </div>
          {file && <p className="text-xs text-slate-500">{file.name} · {(file.size / 1024).toFixed(0)} KB · الحد 500 سطر و5 ميجابايت</p>}
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

          {!result ? (
            <div className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              الأعمدة المطلوبة: SKU أو الباركود، الكمية، وسعر الوحدة. يقبل السعر بالريال في <code dir="ltr">unit_cost_sar</code> أو بالهللة في <code dir="ltr">unit_cost</code>. يدعم Excel وCSV وTXT.
            </div>
          ) : (
            <>
              <div className="grid gap-2 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950 sm:grid-cols-2 lg:grid-cols-4">
                <p><strong>{result.summary.total_rows}</strong> صف إجمالي</p>
                <p><strong>{result.summary.valid_rows}</strong> سطر سليم</p>
                <p><strong>{result.summary.error_rows}</strong> سطر به خطأ</p>
                <p><strong>{result.summary.total_qty}</strong> قطعة · المجموع {formatSar(result.summary.subtotal)} ر.س</p>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[760px] text-right text-sm">
                  <thead className="bg-slate-50 text-slate-600"><tr><th className="px-3 py-3">صف الملف</th><th className="px-3 py-3">الصنف</th><th className="px-3 py-3">SKU / باركود</th><th className="px-3 py-3">الكمية</th><th className="px-3 py-3">سعر الوحدة</th><th className="px-3 py-3">النتيجة</th></tr></thead>
                  <tbody>
                    {result.rows.map((row, index) => <tr key={`${row.row}-${index}`} className={`border-t border-slate-100 ${row.errors.length ? "bg-rose-50/70" : ""}`}>
                      <td className="px-3 py-3">{row.row}</td>
                      <td className="px-3 py-3">{row.product?.name ?? row.name ?? "—"}</td>
                      <td className="px-3 py-3" dir="ltr">{row.product?.sku ?? row.sku ?? row.barcode ?? "—"}</td>
                      <td className="px-3 py-3">{row.qty ?? "—"}</td>
                      <td className="px-3 py-3">{row.unit_cost == null ? "—" : `${formatSar(row.unit_cost)} ر.س`}</td>
                      <td className="px-3 py-3">{row.errors.length ? <ul className="space-y-1 text-rose-700">{row.errors.map((item, errorIndex) => <li key={errorIndex}>{item}</li>)}</ul> : <span className="font-semibold text-emerald-700">سليم</span>}</td>
                    </tr>)}
                  </tbody>
                </table>
              </div>
              {result.rows.length === 0 && <div className="flex items-center justify-center gap-2 py-6 text-slate-500"><FileSpreadsheet className="h-5 w-5" /> لم يرجع التحليل أي صفوف.</div>}
            </>
          )}
        </div>

        {result && <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 md:px-6">
          <p className="text-xs text-slate-500">سيتم إدخال السطور السليمة فقط. السطور الخاطئة تظل خارج الفاتورة.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!result.lines.length} onClick={() => importLines("append")} className="rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50">إضافة السطور السليمة</button>
            <button type="button" disabled={!result.lines.length} onClick={() => importLines("replace")} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">استبدال سطور الفاتورة</button>
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">إغلاق</button>
          </div>
        </footer>}
      </section>
    </div>
  );
}
