import { useNavigate } from "react-router-dom";
import { useAdminDashboard } from "@/admin/hooks/useAdminDashboard";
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
  const navigate = useNavigate();
  const { data, isLoading, error } = useAdminDashboard();
  const dashData = data?.data;

  // Error state
  if (error) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4" dir="rtl">
        <div className="rounded-full bg-red-100 p-4">
          <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-slate-800">حدث خطأ في تحميل البيانات</h3>
          <p className="mt-1 text-sm text-slate-600">
            {error instanceof Error ? error.message : "تأكد من الاتصال بالإنترنت وحاول مرة أخرى"}
          </p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  if (isLoading || !dashData) {
    return (
      <div className="w-full space-y-5 lg:p-3" dir="rtl">
        <DashboardHeaderSkeleton />

        <div className="grid grid-cols-1 gap-5 lg:h-[420px] lg:grid-cols-5">
          <div className="min-h-0 lg:col-span-2">
            <OrdersListSkeleton />
          </div>
          <div className="min-h-0 lg:col-span-3">
            <RevenueChartSkeleton />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <AlertsPanelSkeleton />
          <TodayAppointmentsSkeleton />
          <BranchesRevenueSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 lg:p-3" dir="rtl">
      <DashboardHeader
        data={dashData}
        onNewInvoice={() => navigate("/admin/pos")}
        onNewExam={() => navigate("/admin/eye-exams")}
      />

      <div className="grid grid-cols-1 gap-5 lg:h-[420px] lg:grid-cols-5">
        <div className="min-h-0 lg:col-span-2">
          <OrdersList data={dashData} />
        </div>
        <div className="min-h-0 lg:col-span-3">
          <RevenueChart initialSeries={dashData.sales_series} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <AlertsPanel data={dashData} />
        <TodayAppointments data={dashData} />
        <BranchesRevenue data={dashData} />
      </div>
    </div>
  );
}
