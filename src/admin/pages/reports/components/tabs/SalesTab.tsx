import { useEffect } from "react";
import { cn } from "@/shared/lib/utils";
import { TrendingUp, TrendingDown, FileText, Receipt } from "lucide-react";
import { useSalesReport } from "@/admin/hooks/useReports";
import type { ReportParams } from "@/admin/services/reports.service";
import type { ExportRegistrar } from "../../types";
import { salesCsv } from "../../helpers";
import { clampPct } from "../../helpers";
import {
  Loading,
  ErrorBox,
  EmptyBox,
  Money,
  KpiCard,
  TableCard,
  Head,
  TD,
  TR,
} from "../shared";

interface SalesTabProps {
  params: ReportParams;
  onExport: ExportRegistrar;
}

export function SalesTab({ params, onExport }: SalesTabProps) {
  const { data, isLoading, isError, isFetching, refetch } = useSalesReport(params);
  const report = data?.data;

  useEffect(() => {
    if (!report) return;
    onExport(() => salesCsv(report, String(params.preset)));
    return () => onExport(null);
  }, [report, params.preset, onExport]);

  if (isLoading) return <Loading />;
  if (isError || !report) return <ErrorBox onRetry={() => void refetch()} />;

  const kpis = report.kpis;
  const change = kpis.net_sales_change_pct;
  const isEmpty = report.by_category.length === 0 && report.top_products.length === 0;

  return (
    <div className={cn("space-y-5 transition-opacity", isFetching && "opacity-60")}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KpiCard
          icon={TrendingUp}
          tone="indigo"
          label="صافي المبيعات"
          badge={
            change != null && (
              <span
                className={cn(
                  "flex items-center gap-1 text-xs font-semibold",
                  change >= 0 ? "text-emerald-600" : "text-red-600"
                )}
              >
                {change >= 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                <span dir="ltr">{Number(Math.abs(change).toFixed(1))}%</span>
              </span>
            )
          }
        >
          <Money halalas={kpis.net_sales} />
        </KpiCard>

        <KpiCard
          icon={FileText}
          tone="blue"
          label="عدد الفواتير"
          footer={
            kpis.credit_note_count > 0 ? (
              <p className="text-xs text-red-500 mt-1">
                مرتجعات: {kpis.credit_note_count}
              </p>
            ) : null
          }
        >
          {kpis.invoice_count}
        </KpiCard>

        <KpiCard icon={Receipt} tone="emerald" label="متوسط الفاتورة">
          <Money halalas={kpis.avg_invoice} />
        </KpiCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <KpiCard label="النظارات المُسلّمة" valueClass="text-xl">
          {kpis.glasses_delivered}
        </KpiCard>
        <KpiCard label="متوسط أيام التجهيز" valueClass="text-xl">
          {kpis.avg_fulfillment_days != null
            ? `${kpis.avg_fulfillment_days} يوم`
            : "—"}
        </KpiCard>
      </div>

      {report.by_category.length > 0 && (
        <div
          className="rounded-2xl bg-white p-5"
          style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}
        >
          <h3 className="text-sm font-bold text-slate-800 mb-4">
            المبيعات حسب الفئة
          </h3>
          <div className="space-y-4">
            {report.by_category.map(cat => (
              <div key={cat.category_id}>
                <div className="mb-1.5 flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-700">
                    {cat.category_name}
                  </span>
                  <span className="text-sm font-bold text-slate-800">
                    <Money halalas={cat.amount} />
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{ width: `${clampPct(cat.pct)}%` }}
                    />
                  </div>
                  <span
                    className="w-10 text-left text-xs text-slate-400 tabular-nums"
                    dir="ltr"
                  >
                    {cat.pct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {report.top_products.length > 0 && (
        <TableCard title="المنتجات الأكثر مبيعاً">
          <Head cols={["المنتج", "الكمية", "المبلغ"]} />
          <tbody>
            {report.top_products.map((p, i) => (
              <tr key={`${p.sku}-${i}`} className={TR}>
                <td className={TD}>
                  <p className="font-semibold text-slate-800">{p.name}</p>
                  <p className="text-xs text-slate-400 font-mono">{p.sku}</p>
                </td>
                <td className={cn(TD, "text-slate-600 tabular-nums")}>{p.qty}</td>
                <td className={cn(TD, "font-bold text-slate-800 whitespace-nowrap")}>
                  <Money halalas={p.amount} />
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}

      {isEmpty && (
        <EmptyBox
          icon={<FileText className="h-10 w-10" />}
          message="لا توجد بيانات للفترة المحددة."
        />
      )}
    </div>
  );
}
