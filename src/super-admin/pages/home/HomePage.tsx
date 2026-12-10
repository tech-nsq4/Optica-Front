import { useDashboard }        from "@/super-admin/hooks/useDashboard";
import { StatsCards }          from "./components/StatsCards";
import { RevenueChart }        from "./components/RevenueChart";
import { AlertsList }          from "./components/AlertsList";
import { RecentRegistrations } from "./components/RecentRegistrations";
import { SystemStatus }        from "./components/SystemStatus";

function PageLoader() {
  return (
    <div className="flex h-full items-center justify-center py-32">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
    </div>
  );
}

export function HomePage() {
  const { data, isLoading, isError } = useDashboard();

  if (isLoading) return <PageLoader />;

  if (isError) return (
    <div className="flex h-full items-center justify-center py-32 text-sm text-red-500">
      تعذّر تحميل البيانات، حاول مرة أخرى.
    </div>
  );

  const dashboard = data?.data;

  return (
    <div className="p-4 space-y-4 mx-auto">
      <StatsCards kpis={dashboard?.kpis} summary={dashboard?.summary} />

      <div className="grid grid-cols-5 gap-5">
        <div className="col-span-3 h-full">
          <RevenueChart series={dashboard?.mrr_series ?? []} />
        </div>
        <div className="col-span-2 h-full">
          <AlertsList attention={dashboard?.attention ?? []} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <RecentRegistrations subscribers={dashboard?.recent_subscribers ?? []} />
        <SystemStatus health={dashboard?.health ?? []} />
      </div>
    </div>
  );
}
