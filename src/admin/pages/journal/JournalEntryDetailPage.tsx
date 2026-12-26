import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useJournalEntry } from "@/admin/hooks/useJournal";

export function JournalEntryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const entryId = Number(id);
  const canView = useHasPermission("journal.view");
  const { data, isLoading, isError, error } = useJournalEntry(canView ? entryId : undefined);
  const entry = data?.data.entry;

  if (!canView) return <Navigate to="/dashboard" replace />;
  if (isLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-indigo-600" /></div>;
  if (isError || !entry) return <main className="p-6" dir="rtl"><p role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-700">تعذر تحميل القيد: {error instanceof Error ? error.message : "حدث خطأ غير متوقع"}</p><Link to="/journal" className="mt-4 inline-flex items-center gap-2 text-indigo-700 hover:underline"><ArrowRight className="h-4 w-4" />العودة لليومية</Link></main>;

  const totalDebit = entry.lines.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = entry.lines.reduce((sum, line) => sum + line.credit, 0);
  const format = (value: number) => (value / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return <main className="space-y-5 p-5" dir="rtl">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-l from-indigo-700 to-slate-950 p-6 text-white shadow-sm">
      <div><Link to="/journal" className="mb-3 inline-flex items-center gap-2 text-sm text-indigo-100 hover:text-white"><ArrowRight className="h-4 w-4" />دفتر اليومية</Link><h1 className="text-2xl font-bold">القيد {entry.number}{entry.is_auto && <span className="mr-2 rounded-full bg-white/15 px-2 py-1 text-xs">تلقائي</span>}</h1><p className="mt-1 text-sm text-indigo-100">{entry.entry_date} · {entry.notes}</p></div>
      {entry.voided_at && <span className="rounded-full bg-rose-500/20 px-3 py-1.5 text-sm font-semibold text-rose-100">ملغي</span>}
    </header>
    {entry.reverses_entry_id && <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">هذا القيد عكس قيد سابق: <Link className="font-bold underline" to={`/journal/entries/${entry.reverses_entry_id}`}>فتح القيد {entry.reverses_entry_id}</Link></div>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-right text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">الحساب</th><th className="px-4 py-3">البيان</th><th className="px-4 py-3">مدين</th><th className="px-4 py-3">دائن</th></tr></thead><tbody>{entry.lines.map((line, index) => <tr key={line.id ?? index} className="border-t border-slate-100"><td className="px-4 py-3 font-semibold">{line.account ? `${line.account.code} — ${line.account.name}` : line.account_id}</td><td className="px-4 py-3">{line.description || "—"}</td><td className="px-4 py-3" dir="ltr">{format(line.debit)} ر.س</td><td className="px-4 py-3" dir="ltr">{format(line.credit)} ر.س</td></tr>)}</tbody><tfoot className="border-t-2 border-slate-200 bg-slate-50 font-bold"><tr><td className="px-4 py-3" colSpan={2}>الإجمالي</td><td className="px-4 py-3" dir="ltr">{format(totalDebit)} ر.س</td><td className="px-4 py-3" dir="ltr">{format(totalCredit)} ر.س</td></tr></tfoot></table></div></section>
  </main>;
}
