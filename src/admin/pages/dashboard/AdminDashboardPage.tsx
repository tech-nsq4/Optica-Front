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
  const { data, isLoading } = useAdminDashboard();
  const dashData = data?.data;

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
