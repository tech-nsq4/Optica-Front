import { useEffect } from "react";
import { cn } from "@/shared/lib/utils";
import { Users } from "lucide-react";
import { useStaffReport } from "@/admin/hooks/useReports";
import type { ReportParams } from "@/admin/services/reports.service";
import type { ExportRegistrar } from "../../types";
import { staffCsv } from "../../helpers";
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

interface StaffTabProps {
  params: ReportParams;
  onExport: ExportRegistrar;
}

export function StaffTab({ params, onExport }: StaffTabProps) {
  const { data, isLoading, isError, isFetching, refetch } = useStaffReport(params);
  const report = data?.data;

  useEffect(() => {
    if (!report || report.staff.length === 0) return;
    onExport(() => staffCsv(report, String(params.preset)));
    return () => onExport(null);
  }, [report, params.preset, onExport]);

  if (isLoading) return <Loading />;
  if (isError || !report) return <ErrorBox onRetry={() => void refetch()} />;

  if (report.staff.length === 0) {
    return (
      <EmptyBox
        icon={<Users className="h-10 w-10" />}
        message="لا توجد مبيعات للموظفين في هذه الفترة."
      />
    );
  }

  return (
    <div className={cn("transition-opacity", isFetching && "opacity-60")}>
      <TableCard title="أداء الموظفين">
        <Head
          cols={["الموظف", "عدد الفواتير", "إجمالي المبيعات", "متوسط الفاتورة"]}
        />
        <tbody>
          {report.staff.map(m => (
            <tr key={m.member_id} className={TR}>
              <td className={cn(TD, "py-4")}>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 font-bold text-xs">
                    {m.name?.charAt(0) ?? "—"}
                  </div>
                  <span className="font-semibold text-slate-800">{m.name}</span>
                </div>
              </td>
              <td className={cn(TD, "py-4 text-slate-600 tabular-nums")}>
                {m.invoice_count}
              </td>
              <td className={cn(TD, "py-4 font-bold text-slate-800 whitespace-nowrap")}>
                <Money halalas={m.total_sales} />
              </td>
              <td className={cn(TD, "py-4 text-slate-700 whitespace-nowrap")}>
                <Money halalas={m.avg_sale} />
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>
    </div>
  );
}
