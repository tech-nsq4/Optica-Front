import { Card } from "./shared";

const BAR_HEIGHTS = [60, 90, 70, 120, 100, 150, 110, 170, 130, 160, 140, 190, 150, 180];

function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded bg-slate-100 ${className}`} />;
}

export function DashboardHeaderSkeleton() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-slate-100">
        <div className="space-y-2">
          <Block className="h-3 w-32" />
          <Block className="h-6 w-52" />
          <Block className="h-3 w-64" />
        </div>
        <div className="flex gap-2">
          <Block className="h-10 w-28 !rounded-xl" />
          <Block className="h-10 w-32 !rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="min-h-[132px] space-y-4 rounded-2xl bg-white p-4 ring-1 ring-slate-100">
            <div className="flex items-center justify-between">
              <Block className="h-4 w-28" />
              <Block className="h-10 w-10 !rounded-xl" />
            </div>
            <Block className="h-8 w-24" />
            <Block className="h-3 w-36" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function OrdersListSkeleton() {
  return (
    <Card>
      <div className="mb-4 flex items-center gap-2.5">
        <Block className="h-9 w-9 !rounded-xl" />
        <Block className="h-4 w-28" />
      </div>
      <ul className="flex-1 space-y-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <li key={i} className="flex items-center gap-3 px-3 py-2.5">
            <Block className="h-2 w-2 !rounded-full" />
            <div className="flex-1 space-y-2">
              <Block className="h-4 w-32" />
              <Block className="h-3 w-48" />
            </div>
            <Block className="h-6 w-14 !rounded-full" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function RevenueChartSkeleton() {
  return (
    <Card>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="space-y-2">
          <Block className="h-4 w-28" />
          <Block className="h-7 w-40" />
          <Block className="h-3 w-24" />
        </div>
        <Block className="h-9 w-48 !rounded-xl" />
      </div>
      <div className="flex min-h-[240px] flex-1 items-end gap-2 px-4 pb-4">
        {BAR_HEIGHTS.map((h, i) => (
          <div key={i} className="flex-1 animate-pulse rounded-t bg-slate-100" style={{ height: h }} />
        ))}
      </div>
    </Card>
  );
}

export function AlertsPanelSkeleton() {
  return (
    <Card>
      <div className="mb-4 flex items-center gap-2.5">
        <Block className="h-9 w-9 !rounded-xl" />
        <Block className="h-4 w-28" />
      </div>
      <ul className="flex-1 space-y-2">
        {[0, 1, 2].map((i) => (
          <li key={i} className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-3">
            <Block className="h-9 w-9 !rounded-xl" />
            <div className="flex-1 space-y-2">
              <Block className="h-4 w-full" />
              <Block className="h-3 w-3/4" />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function TodayAppointmentsSkeleton() {
  return (
    <Card>
      <div className="mb-4 flex items-center gap-2.5">
        <Block className="h-9 w-9 !rounded-xl" />
        <Block className="h-4 w-36" />
      </div>
      <ul className="flex-1 space-y-2">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="flex items-center gap-3 px-2 py-2.5">
            <Block className="h-8 w-14 !rounded-lg" />
            <div className="flex-1 space-y-2">
              <Block className="h-4 w-32" />
              <Block className="h-3 w-44" />
            </div>
            <Block className="h-6 w-14 !rounded-full" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function BranchesRevenueSkeleton() {
  return (
    <Card>
      <div className="mb-4 flex items-center gap-2.5">
        <Block className="h-9 w-9 !rounded-xl" />
        <Block className="h-4 w-20" />
      </div>
      <ul className="flex-1 space-y-5">
        {[0, 1, 2].map((i) => (
          <li key={i}>
            <div className="mb-2 flex justify-between gap-3">
              <Block className="h-4 w-32" />
              <Block className="h-4 w-24" />
            </div>
            <Block className="h-2 w-full !rounded-full" />
          </li>
        ))}
      </ul>
    </Card>
  );
}