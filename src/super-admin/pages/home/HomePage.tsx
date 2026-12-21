import { useEffect, useState } from "react";
import { dashboardService } from "@/super-admin/services/dashboard.service";
import { subscribersService } from "@/super-admin/services/subscribers.service";
import type { DashboardData } from "@/super-admin/services/dashboard.service";
import type { Subscriber } from "@/super-admin/services/subscribers.service";
import { StatsCards }          from "./components/StatsCards";
import { DashboardHeader }     from "./components/DashboardHeader";
import { RevenueChart }        from "./components/RevenueChart";
import { RecentRegistrations } from "./components/RecentRegistrations";
import { AlertsList }          from "./components/AlertsList";
import { SystemStatus }        from "./components/SystemStatus";

const ERROR_MESSAGE = "تعذّر تحميل البيانات، حاول مرة أخرى.";

export function HomePage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [recentSubscribers, setRecentSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      dashboardService.get(),
      subscribersService.list({ per_page: 5, page: 1 }),
    ])
      .then(([dashRes, subsRes]) => {
        if (cancelled) return;
        if (!dashRes.data) throw new Error("Empty dashboard response");
        setData(dashRes.data);
        setRecentSubscribers(subsRes.data.subscribers ?? []);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("dashboard error:", err?.response?.status, err?.response?.data ?? err);
        setError(
          err?.response?.status
            ? `تعذّر تحميل البيانات (خطأ ${err.response.status})`
            : ERROR_MESSAGE
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="space-y-5 p-5" dir="rtl">
        {/* Header skeleton */}
        <div className="rounded-2xl bg-white p-5" style={{ boxShadow: "rgba(53,55,81,0.06) 0px 6px 24px 0px" }}>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-5 w-36 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-3 w-56 animate-pulse rounded-lg bg-slate-100" />
            </div>
            <div className="flex gap-2">
              <div className="h-9 w-24 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-9 w-28 animate-pulse rounded-xl bg-slate-100" />
            </div>
          </div>
        </div>

        {/* Stats skeleton */}
        <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="rounded-2xl bg-white p-5" style={{ boxShadow: "rgba(53,55,81,0.06) 0px 6px 24px 0px" }}>
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-4 w-24 animate-pulse rounded-lg bg-slate-100" />
              </div>
              <div className="mt-5 h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
              <div className="mt-3 h-8 w-full animate-pulse rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>

        {/* Chart + Alerts skeleton */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl bg-white p-5" style={{ boxShadow: "rgba(53,55,81,0.06) 0px 6px 24px 0px" }}>
            <div className="h-5 w-32 animate-pulse rounded-lg bg-slate-100" />
            <div className="mt-4 h-48 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
          <div className="rounded-2xl bg-white p-5" style={{ boxShadow: "rgba(53,55,81,0.06) 0px 6px 24px 0px" }}>
            <div className="h-5 w-28 animate-pulse rounded-lg bg-slate-100" />
            <div className="mt-4 space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-12 w-full animate-pulse rounded-xl bg-slate-100" />)}
            </div>
          </div>
        </div>

        {/* Bottom skeleton */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {[1,2].map(i => (
            <div key={i} className="rounded-2xl bg-white p-5" style={{ boxShadow: "rgba(53,55,81,0.06) 0px 6px 24px 0px" }}>
              <div className="h-5 w-32 animate-pulse rounded-lg bg-slate-100" />
              <div className="mt-4 space-y-3">
                {[1,2,3,4].map(j => <div key={j} className="h-12 w-full animate-pulse rounded-xl bg-slate-100" />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center py-32 text-sm text-red-500" dir="rtl">
        {error ?? ERROR_MESSAGE}
      </div>
    );
  }

  return (
    <div className="space-y-5 p-5" dir="rtl">
      <DashboardHeader summary={data.summary} />
      <StatsCards kpis={data.kpis} summary={data.summary} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart series={data.mrr_series} />
        </div>
        <AlertsList attention={data.attention} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <RecentRegistrations subscribers={recentSubscribers} />
        <SystemStatus health={data.health} />
      </div>
    </div>
  );
}