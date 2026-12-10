import { useEffect } from "react";
import { cn } from "@/shared/lib/utils";
import { Package } from "lucide-react";
import { useStockReport } from "@/admin/hooks/useReports";
import type { ReportParams } from "@/admin/services/reports.service";
import type { ExportRegistrar } from "../../types";
import { stockCsv } from "../../helpers";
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

interface StockTabProps {
  params: ReportParams;
  onExport: ExportRegistrar;
}

export function StockTab({ params, onExport }: StockTabProps) {
  const { data, isLoading, isError, isFetching, refetch } = useStockReport(params);
  const report = data?.data;

  useEffect(() => {
    if (!report) return;
    onExport(() => stockCsv(report, String(params.preset)));
    return () => onExport(null);
  }, [report, params.preset, onExport]);

  if (isLoading) return <Loading />;
  if (isError || !report) return <ErrorBox onRetry={() => void refetch()} />;

  const kpis = report.kpis;
  const noIssues = report.low_stock.length === 0 && report.dead_stock.length === 0;

  return (
    <div className={cn("space-y-5 transition-opacity", isFetching && "opacity-60")}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="قيمة المخزون" valueClass="text-xl">
          <Money halalas={kpis.valuation_cost} />
        </KpiCard>
        <KpiCard label="المنتجات النشطة" valueClass="text-xl">
          {kpis.active_skus}
        </KpiCard>
        <KpiCard label="مخزون منخفض" valueClass="text-xl text-amber-600">
          {kpis.low_stock_count}
        </KpiCard>
        <KpiCard
          label="مخزون راكد"
          valueClass="text-xl text-red-600"
          footer={
            <p className="text-xs text-slate-400 mt-1">
              <Money halalas={kpis.dead_stock_value} />
            </p>
          }
        >
          {kpis.dead_stock_count}
        </KpiCard>
      </div>

      {report.low_stock.length > 0 && (
        <TableCard title="المخزون المنخفض">
          <Head cols={["المنتج", "الكمية الحالية", "نقطة الطلب"]} />
          <tbody>
            {report.low_stock.map((item, i) => (
              <tr key={`${item.sku}-${i}`} className={TR}>
                <td className={TD}>
                  <p className="font-semibold text-slate-800">{item.name}</p>
                  <p className="text-xs text-slate-400 font-mono">{item.sku}</p>
                </td>
                <td className={cn(TD, "text-amber-600 font-bold tabular-nums")}>
                  {item.stock}
                </td>
                <td className={cn(TD, "text-slate-600 tabular-nums")}>
                  {item.reorder_point}
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}

      {report.dead_stock.length > 0 && (
        <TableCard title={`المخزون الراكد (أكثر من ${kpis.dead_stock_days} يوم)`}>
          <Head cols={["المنتج", "الكمية", "التكلفة", "الأيام"]} />
          <tbody>
            {report.dead_stock.map((item, i) => (
              <tr key={`${item.sku}-${i}`} className={TR}>
                <td className={TD}>
                  <p className="font-semibold text-slate-800">{item.name}</p>
                  <p className="text-xs text-slate-400 font-mono">{item.sku}</p>
                </td>
                <td className={cn(TD, "text-slate-600 tabular-nums")}>{item.stock}</td>
                <td className={cn(TD, "text-slate-800 whitespace-nowrap")}>
                  <Money halalas={item.cost} />
                </td>
                <td className={cn(TD, "text-red-600 font-bold tabular-nums")}>
                  {item.days_since_sale}
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}

      {noIssues && (
        <EmptyBox
          icon={<Package className="h-10 w-10" />}
          message="لا يوجد مخزون منخفض أو راكد حاليًا."
        />
      )}

      {report.as_of && (
        <p className="text-xs text-slate-400 text-center">
          بيانات المخزون حتى {new Date(report.as_of).toLocaleString("ar-SA")}
        </p>
      )}
    </div>
  );
}
