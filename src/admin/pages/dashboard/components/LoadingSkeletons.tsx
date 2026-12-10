import { Card } from "./shared";

// ─── Header Skeleton ──────────────────────────────────────────────────────────

export function DashboardHeaderSkeleton() {
  return (
    <section className="rounded-2xl border border-slate-200/70 bg-white px-6 py-5 animate-pulse">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex-1">
          <div className="mb-1 h-3 w-32 rounded bg-slate-200" />
          <div className="h-7 w-48 rounded bg-slate-200" />
          <div className="mt-2 h-4 w-64 rounded bg-slate-200" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="h-9 w-28 rounded-lg bg-slate-200" />
          <div className="h-9 w-32 rounded-lg bg-slate-200" />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="rounded-2xl bg-slate-100 px-5 py-6 flex flex-col items-center justify-center gap-2"
          >
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-12 w-24 rounded bg-slate-200" />
            <div className="h-3 w-40 rounded bg-slate-200" />
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Orders List Skeleton ─────────────────────────────────────────────────────

export function OrdersListSkeleton() {
  return (
    <Card>
      <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-5 w-32 rounded bg-slate-200" />
          <div className="h-5 w-5 rounded-full bg-slate-200" />
        </div>
      </div>

      <ul className="flex-1 space-y-1">
        {[...Array(5)].map((_, i) => (
          <li
            key={i}
            className="flex items-center gap-2 rounded-xl px-3 py-3 animate-pulse"
          >
            <div className="h-2 w-2 shrink-0 rounded-full bg-slate-200" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-32 rounded bg-slate-200" />
              <div className="h-3 w-48 rounded bg-slate-200" />
            </div>
            <div className="h-7 w-16 shrink-0 rounded-lg bg-slate-200" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ─── Revenue Chart Skeleton ───────────────────────────────────────────────────

export function RevenueChartSkeleton() {
  return (
    <Card>
      <div className="mb-4 flex shrink-0 flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="h-5 w-32 rounded bg-slate-200" />
          <div className="h-7 w-40 rounded bg-slate-200" />
          <div className="h-3 w-28 rounded bg-slate-200" />
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-7 w-16 rounded-md bg-slate-200" />
          ))}
        </div>
      </div>

      <div className="min-h-[260px] flex-1 flex items-end gap-2 px-4 pb-4 animate-pulse">
        {[...Array(14)].map((_, i) => (
          <div
            key={i}
            className="flex-1 bg-slate-200 rounded-t"
            style={{ height: `${Math.random() * 100 + 50}px` }}
          />
        ))}
      </div>

      <div className="mt-3 h-3 w-full rounded bg-slate-200" />
    </Card>
  );
}

// ─── Alerts Panel Skeleton ────────────────────────────────────────────────────

export function AlertsPanelSkeleton() {
  return (
    <Card>
      <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-5 w-28 rounded bg-slate-200" />
          <div className="h-5 w-5 rounded-full bg-slate-200" />
        </div>
      </div>

      <ul className="flex-1 space-y-2">
        {[...Array(3)].map((_, i) => (
          <li
            key={i}
            className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-3 animate-pulse"
          >
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-full rounded bg-slate-200" />
              <div className="h-3 w-3/4 rounded bg-slate-200" />
            </div>
            <div className="h-6 w-16 shrink-0 rounded-md bg-slate-200" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ─── Today Appointments Skeleton ──────────────────────────────────────────────

export function TodayAppointmentsSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-5 w-36 rounded bg-slate-200" />
        </div>
        <div className="h-4 w-20 rounded bg-slate-200" />
      </div>

      <ul className="flex-1 space-y-1">
        {[...Array(4)].map((_, i) => (
          <li
            key={i}
            className="flex items-center gap-3 rounded-xl px-3 py-3 animate-pulse"
            dir="rtl"
          >
            <div className="h-6 w-16 shrink-0 rounded-full bg-slate-200" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-32 rounded bg-slate-200" />
              <div className="h-3 w-48 rounded bg-slate-200" />
            </div>
            <div className="h-4 w-14 shrink-0 rounded bg-slate-200" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ─── Branches Revenue Skeleton ────────────────────────────────────────────────

export function BranchesRevenueSkeleton() {
  return (
    <Card>
      <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
        <div className="h-5 w-24 rounded bg-slate-200" />
        <div className="h-3 w-20 rounded bg-slate-200" />
      </div>

      <ul className="flex-1 space-y-5">
        {[...Array(3)].map((_, i) => (
          <li key={i} className="animate-pulse">
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <div className="h-4 w-32 rounded bg-slate-200" />
              <div className="h-4 w-28 rounded bg-slate-200" />
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-200"
                style={{ width: `${(i + 1) * 30}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
