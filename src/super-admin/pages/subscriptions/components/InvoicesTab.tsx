import { useMemo, useState } from "react";
import { Search, X, ChevronLeft, ChevronRight, FileX } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useInvoices } from "@/super-admin/hooks/useBilling";
import { formatDate, formatSAR } from "@/shared/lib/format";
import { Card, Button } from "@/super-admin/components/ui";
import { statusMeta, tintFor } from "./billing-meta";

const PAGE_SIZE = 10;

const FILTERS = [
  { key: "all",     label: "الكل" },
  { key: "paid",    label: "مدفوعة" },
  { key: "pending", label: "انتظار" },
  { key: "failed",  label: "فشل الخصم" },
  { key: "overdue", label: "متأخرة" },
];

export function InvoicesTab() {
  const { data, isLoading, isError, refetch } = useInvoices();
  const invoices = data?.data.invoices ?? [];
  const total    = Number(data?.meta.total) || invoices.length;

  const [filter, setFilter] = useState("all");
  const [q, setQ]           = useState("");
  const [page, setPage]     = useState(1);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: invoices.length };
    invoices.forEach(i => { c[i.status] = (c[i.status] ?? 0) + 1; });
    return c;
  }, [invoices]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return invoices.filter(i =>
      (filter === "all" || i.status === filter) &&
      (!term || (i.subscriber_name ?? "").toLowerCase().includes(term) || String(i.id).includes(term))
    );
  }, [invoices, filter, q]);

  const lastPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current  = Math.min(page, lastPage);
  const rows     = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const pageTotal = filtered.reduce((a, i) => a + (i.amount ?? 0), 0);

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-slate-50 px-5 py-4">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-3 w-40 animate-pulse rounded bg-slate-100" />
            <div className="mr-auto h-6 w-20 animate-pulse rounded-full bg-slate-100" />
          </div>
        ))}
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="p-14 text-center">
        <p className="text-sm font-semibold text-red-600">تعذّر تحميل الفواتير</p>
        <Button variant="primary" className="mt-4" onClick={() => refetch()}>إعادة المحاولة</Button>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      {/* شريط الأدوات */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <div className="flex w-72 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            value={q}
            onChange={e => { setQ(e.target.value); setPage(1); }}
            placeholder="اسم المحل أو رقم الفاتورة"
            className="flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
          {q && (
            <button onClick={() => setQ("")} aria-label="مسح" className="cursor-pointer text-slate-300 hover:text-slate-500">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
          {FILTERS.map(f => {
            const sel = filter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => { setFilter(f.key); setPage(1); }}
                className={cn(
                  "flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition",
                  sel ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:bg-white hover:text-slate-700"
                )}
              >
                {f.label}
                <span className={cn("rounded-md px-1.5 text-[11px] font-bold", sel ? "bg-white/20 text-white" : "bg-white text-slate-500")}>
                  {counts[f.key] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* الجدول */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              {["الفاتورة", "المحل", "التاريخ", "المبلغ", "الحالة"].map((h, i) => (
                <th key={h} className={cn("px-4 py-3.5 text-xs font-bold text-slate-500", i === 4 ? "text-center" : "text-right")}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map(inv => {
              const st = statusMeta(inv.status);
              const name = inv.subscriber_name ?? "—";
              return (
                <tr key={inv.id} className="transition hover:bg-indigo-50/40">
                  <td className="px-4 py-3.5 text-xs text-slate-500"><bdi dir="ltr" className="font-mono">#{inv.id}</bdi></td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-extrabold text-white", tintFor(name))}>
                        {name.trim().charAt(0) || "?"}
                      </span>
                      <span className="text-sm font-bold text-slate-800">{name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-slate-500">{formatDate(inv.created_at)}</td>
                  <td className="px-4 py-3.5 text-sm font-extrabold text-slate-800">{formatSAR(inv.amount)}</td>
                  <td className="px-4 py-3.5 text-center">
                    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold ring-1", st.pill)}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
                      {st.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {rows.length === 0 && (
          <div className="flex flex-col items-center py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-300"><FileX className="h-7 w-7" /></span>
            <p className="mt-3 text-sm font-semibold text-slate-600">
              {invoices.length === 0 ? "لا توجد فواتير بعد" : "لا توجد نتائج"}
            </p>
          </div>
        )}
      </div>

      {/* التذييل */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-3">
        <span className="text-xs text-slate-400">
          عرض <b className="text-slate-600">{filtered.length}</b> من <b className="text-slate-600">{total.toLocaleString("en-US")}</b> فاتورة
        </span>
        <span className="text-xs font-semibold text-slate-600">
          الإجمالي: <span className="text-indigo-600">{formatSAR(pageTotal)}</span>
        </span>
        {lastPage > 1 && (
          <div className="flex items-center gap-1">
            <button aria-label="السابق" disabled={current <= 1} onClick={() => setPage(current - 1)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="px-3 text-xs font-bold text-slate-600">{current} / {lastPage}</span>
            <button aria-label="التالي" disabled={current >= lastPage} onClick={() => setPage(current + 1)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </Card>
  );
}