import { useEffect } from "react";
import { cn } from "@/shared/lib/utils";
import { Receipt } from "lucide-react";
import { useVATReport } from "@/admin/hooks/useReports";
import type { ReportParams } from "@/admin/services/reports.service";
import type { ExportRegistrar } from "../../types";
import { vatCsv } from "../../helpers";
import {
  Loading,
  ErrorBox,
  EmptyBox,
  Money,
  TableCard,
  Head,
  TD,
  TR,
} from "../shared";

interface VATTabProps {
  params: ReportParams;
  onExport: ExportRegistrar;
}

export function VATTab({ params, onExport }: VATTabProps) {
  const { data, isLoading, isError, isFetching, refetch } = useVATReport(params);
  const report = data?.data;

  useEffect(() => {
    if (!report) return;
    onExport(() => vatCsv(report, String(params.preset)));
    return () => onExport(null);
  }, [report, params.preset, onExport]);

  if (isLoading) return <Loading />;
  if (isError || !report) return <ErrorBox onRetry={() => void refetch()} />;

  return (
    <div className={cn("space-y-5 transition-opacity", isFetching && "opacity-60")}>
      {report.note && (
        <div className="rounded-2xl bg-blue-50 border border-blue-100 p-4">
          <p className="text-xs text-blue-700 leading-relaxed">{report.note}</p>
        </div>
      )}

      {report.summary.length === 0 ? (
        <EmptyBox
          icon={<Receipt className="h-10 w-10" />}
          message="لا توجد بيانات ضريبية للفترة المحددة."
        />
      ) : (
        <TableCard title="ملخص ضريبة القيمة المضافة">
          <Head cols={["الكود", "البند", "المبلغ", "التعديلات", "الضريبة"]} />
          <tbody>
            {report.summary.map((line, i) => (
              <tr
                key={`${line.code}-${i}`}
                className={cn(TR, line.code === "6" && "bg-slate-50 font-bold")}
              >
                <td className={cn(TD, "text-slate-600 font-mono")}>{line.code}</td>
                <td className={cn(TD, "text-slate-700")}>{line.label}</td>
                <td className={cn(TD, "text-slate-800 whitespace-nowrap")}>
                  <Money halalas={line.amount} />
                </td>
                <td className={cn(TD, "text-slate-800 whitespace-nowrap")}>
                  <Money halalas={line.adjustments} />
                </td>
                <td className={cn(TD, "font-bold text-slate-800 whitespace-nowrap")}>
                  <Money halalas={line.vat} />
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
    </div>
  );
}
