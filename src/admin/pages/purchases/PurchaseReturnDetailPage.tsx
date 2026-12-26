import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, Loader2, Printer } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { usePurchaseReturn } from "@/admin/hooks/usePurchases";

const formatSar = (halalas: number) => (halalas / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PurchaseReturnDetailPage() {
  const { id } = useParams<{ id: string }>();
  const returnId = Number(id);
  const canView = useHasPermission("purchases.view");
  const canViewCost = useHasPermission("inventory.view_cost");
  const { data, isLoading, isError, error } = usePurchaseReturn(returnId, canView);
  const item = data?.data.return;

  if (!canView) return <Navigate to="/dashboard" replace />;
  if (isLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-indigo-600" /></div>;
  if (isError || !item) return <main className="p-6" dir="rtl"><p role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-700">تعذر تحميل المرتجع: {error instanceof Error ? error.message : "حدث خطأ غير متوقع"}</p><Link to="/purchase-returns" className="mt-4 inline-block text-indigo-700 hover:underline">العودة إلى مرتجعات المشتريات</Link></main>;

  return (
    <main className="space-y-5 p-5" dir="rtl">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-l from-indigo-700 to-slate-950 p-6 text-white shadow-sm">
        <div><Link to="/purchase-returns" className="mb-3 inline-flex items-center gap-2 text-sm text-indigo-100 hover:text-white"><ArrowRight className="h-4 w-4" /> مرتجعات المشتريات</Link><h1 className="text-2xl font-bold">مرتجع {item.number}</h1><p className="mt-1 text-sm text-indigo-100">{item.return_date} · {item.supplier.name} · {item.branch.name}</p></div>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25 print:hidden"><Printer className="h-4 w-4" /> طباعة</button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Info label="فاتورة الشراء" value={item.purchase.number} href={`/purchases/${item.purchase.id}`} />
        <Info label="المورد" value={item.supplier.name} />
        <Info label="الفرع" value={item.branch.name} />
        <Info label="عدد القطع" value={String(item.pieces_count)} />
      </section>

      {canViewCost && <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4"><Metric label="الصافي" value={item.subtotal} /><Metric label="الضريبة" value={item.vat} /><Metric label="إجمالي المرتجع" value={item.total} /><Metric label="تكلفة المخزون الخارجة" value={item.stock_cost} /></section>}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 px-5 py-4"><h2 className="font-bold text-slate-900">الأصناف المرتجعة</h2></div><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-right text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">الصنف</th><th className="px-4 py-3">SKU</th><th className="px-4 py-3">الكمية</th>{canViewCost && <><th className="px-4 py-3">الصافي</th><th className="px-4 py-3">الضريبة</th><th className="px-4 py-3">متوسط التكلفة</th></>}</tr></thead><tbody>{item.lines.map((line) => <tr key={line.id} className="border-t border-slate-100"><td className="px-4 py-3 font-semibold">{line.product_name}</td><td className="px-4 py-3" dir="ltr">{line.sku}</td><td className="px-4 py-3">{line.qty}</td>{canViewCost && <><td className="px-4 py-3">{line.net == null ? "—" : `${formatSar(line.net)} ر.س`}</td><td className="px-4 py-3">{line.vat == null ? "—" : `${formatSar(line.vat)} ر.س`}</td><td className="px-4 py-3">{line.avg_cost == null ? "—" : `${formatSar(line.avg_cost)} ر.س`}</td></>}</tr>)}</tbody></table></div></section>

      <section className="grid gap-4 lg:grid-cols-2"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-3 font-bold text-slate-900">الاسترداد</h2><p className="text-sm text-slate-600">{item.refund_method ? `طريقة الاسترداد: ${item.refund_method === "cash" ? "نقدي" : item.refund_method === "transfer" ? "تحويل" : "شيك"}` : "لم يُسجل استرداد مع المرتجع"}</p>{canViewCost && item.refund_amount != null && <p className="mt-2 font-bold text-emerald-700">{formatSar(item.refund_amount)} ر.س</p>}{item.refund_reference && <p className="mt-1 text-sm text-slate-500">المرجع: {item.refund_reference}</p>}</div><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-3 font-bold text-slate-900">ملاحظات المرتجع</h2><p className="text-sm text-slate-600">{item.reason || "لا توجد ملاحظات"}</p><p className="mt-3 text-xs text-slate-400">سجله {item.created_by.name} · {new Date(item.created_at).toLocaleString("ar-SA-u-ca-gregory")}</p></div></section>
    </main>
  );
}

function Info({ label, value, href }: { label: string; value: string; href?: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">{label}</p>{href ? <Link to={href} className="mt-1 block font-bold text-indigo-700 hover:underline">{value}</Link> : <p className="mt-1 font-bold text-slate-900">{value}</p>}</div>;
}

function Metric({ label, value }: { label: string; value: number | null }) {
  return <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 font-bold text-slate-900">{value == null ? "—" : `${formatSar(value)} ر.س`}</p></div>;
}
