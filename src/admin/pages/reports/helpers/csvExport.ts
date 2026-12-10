import type { CsvCell, CsvFile } from "../types";
import { toRiyals } from "./formatters";
import type {
  useSalesReport,
  useVATReport,
  useStaffReport,
  useStockReport,
} from "@/admin/hooks/useReports";

type SalesReport = NonNullable<ReturnType<typeof useSalesReport>["data"]>["data"];
type VatReport = NonNullable<ReturnType<typeof useVATReport>["data"]>["data"];
type StaffReport = NonNullable<ReturnType<typeof useStaffReport>["data"]>["data"];
type StockReport = NonNullable<ReturnType<typeof useStockReport>["data"]>["data"];

function csvEscape(v: CsvCell): string {
  const s = v == null ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function downloadCsv(file: CsvFile) {
  const body = file.rows.map(r => r.map(csvEscape).join(",")).join("\r\n");
  // BOM عشان Excel يقرأ العربي صح
  const blob = new Blob(["\uFEFF" + body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${file.name}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function salesCsv(r: SalesReport, preset: string): CsvFile {
  const k = r.kpis;
  return {
    name: `sales-${preset}`,
    rows: [
      ["المؤشر", "القيمة"],
      ["صافي المبيعات (ر.س)", toRiyals(k.net_sales)],
      ["عدد الفواتير", k.invoice_count],
      ["المرتجعات", k.credit_note_count],
      ["متوسط الفاتورة (ر.س)", toRiyals(k.avg_invoice)],
      ["النظارات المسلّمة", k.glasses_delivered],
      ["متوسط أيام التجهيز", k.avg_fulfillment_days],
      [],
      ["الفئة", "المبلغ (ر.س)", "النسبة %"],
      ...r.by_category.map(c => [c.category_name, toRiyals(c.amount), c.pct]),
      [],
      ["المنتج", "SKU", "الكمية", "المبلغ (ر.س)"],
      ...r.top_products.map(p => [p.name, p.sku, p.qty, toRiyals(p.amount)]),
    ],
  };
}

export function vatCsv(r: VatReport, preset: string): CsvFile {
  return {
    name: `vat-${preset}`,
    rows: [
      ["الكود", "البند", "المبلغ (ر.س)", "التعديلات (ر.س)", "الضريبة (ر.س)"],
      ...r.summary.map(l => [
        l.code,
        l.label,
        toRiyals(l.amount),
        toRiyals(l.adjustments),
        toRiyals(l.vat),
      ]),
    ],
  };
}

export function staffCsv(r: StaffReport, preset: string): CsvFile {
  return {
    name: `staff-${preset}`,
    rows: [
      ["الموظف", "عدد الفواتير", "إجمالي المبيعات (ر.س)", "متوسط الفاتورة (ر.س)"],
      ...r.staff.map(m => [
        m.name,
        m.invoice_count,
        toRiyals(m.total_sales),
        toRiyals(m.avg_sale),
      ]),
    ],
  };
}

export function stockCsv(r: StockReport, preset: string): CsvFile {
  const k = r.kpis;
  return {
    name: `stock-${preset}`,
    rows: [
      ["المؤشر", "القيمة"],
      ["قيمة المخزون (ر.س)", toRiyals(k.valuation_cost)],
      ["المنتجات النشطة", k.active_skus],
      ["مخزون منخفض", k.low_stock_count],
      ["مخزون راكد", k.dead_stock_count],
      ["قيمة المخزون الراكد (ر.س)", toRiyals(k.dead_stock_value)],
      [],
      ["المخزون المنخفض"],
      ["المنتج", "SKU", "الكمية الحالية", "نقطة الطلب"],
      ...r.low_stock.map(i => [i.name, i.sku, i.stock, i.reorder_point]),
      [],
      [`المخزون الراكد (أكثر من ${k.dead_stock_days} يوم)`],
      ["المنتج", "SKU", "الكمية", "التكلفة (ر.س)", "الأيام"],
      ...r.dead_stock.map(i => [i.name, i.sku, i.stock, toRiyals(i.cost), i.days_since_sale]),
    ],
  };
}
