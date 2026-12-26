import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useAdminDashboard } from "@/admin/hooks/useAdminDashboard";
import { usePermissions } from "@/admin/hooks/usePermissions";
import { DashboardHeader } from "./components/DashboardHeader";
import { OrdersList } from "./components/OrdersList";
import { RevenueChart } from "./components/RevenueChart";
import { AlertsPanel } from "./components/AlertsPanel";
import { TodayAppointments } from "./components/TodayAppointments";
import { BranchesRevenue } from "./components/BranchesRevenue";
import {
  DashboardHeaderSkeleton,
  OrdersListSkeleton,
  RevenueChartSkeleton,
  AlertsPanelSkeleton,
  TodayAppointmentsSkeleton,
  BranchesRevenueSkeleton,
} from "./components/LoadingSkeletons";

export function AdminDashboardPage() {
  const navigate    = useNavigate();
  const permissions = usePermissions();
  const canViewOrders = permissions.includes("*") || permissions.includes("orders.view");
  const { data, isLoading, error, refetch, isFetching } = useAdminDashboard();
  const dashData = data?.data;

  if (error && !dashData) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4" dir="rtl">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500 ring-8 ring-red-50/50">
          <AlertCircle className="h-7 w-7" />
        </span>
        <div className="text-center">
          <h3 className="text-base font-bold text-slate-800">حدث خطأ في تحميل البيانات</h3>
          <p className="mt-1 text-sm text-slate-500">
            {error instanceof Error ? error.message : "تأكد من الاتصال وحاول مرة أخرى"}
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="cursor-pointer rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300/50 transition hover:brightness-110 active:scale-95 disabled:opacity-60"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  const loading = isLoading || !dashData;

  return (
    <div className="min-h-full w-full space-y-5 bg-white p-4 sm:p-6" dir="rtl">
      {loading ? <DashboardHeaderSkeleton /> : (
        <DashboardHeader
          data={dashData}
          onNewInvoice={() => navigate("/pos")}
          onNewExam={() => navigate("/eye-exams")}
        />
      )}

      <div className="grid grid-cols-1 gap-5 lg:h-[420px] lg:grid-cols-5">
        {canViewOrders && (
          <div className="min-h-0 lg:col-span-2">
            {loading ? <OrdersListSkeleton /> : <OrdersList data={dashData} />}
          </div>
        )}
        <div className={`min-h-0 ${canViewOrders ? "lg:col-span-3" : "lg:col-span-5"}`}>
          {loading ? <RevenueChartSkeleton /> : <RevenueChart initialSeries={dashData.sales_series} />}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {loading ? (
          <>
            <AlertsPanelSkeleton />
            <TodayAppointmentsSkeleton />
            <BranchesRevenueSkeleton />
          </>
        ) : (
          <>
            <AlertsPanel data={dashData} />
            <TodayAppointments data={dashData} />
            <BranchesRevenue data={dashData} />
          </>
        )}
      </div>
    </div>
  );
}