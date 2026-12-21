import { SHADOW } from "../../constants";

export function AppointmentsLoadingSkeleton() {
  return (
    <div className="p-5 w-full min-h-full animate-pulse" dir="rtl">
      {/* Header Skeleton */}
      <div className="rounded-2xl bg-white px-6 py-5 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1">
            <div className="h-7 w-40 rounded bg-slate-200 mb-2" />
            <div className="h-4 w-56 rounded bg-slate-200" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-10 w-28 rounded-xl bg-slate-200" />
            <div className="h-10 w-32 rounded-xl bg-slate-200" />
          </div>
        </div>
      </div>

      {/* Controls Skeleton */}
      <div
        className="rounded-2xl bg-white px-5 py-4 mb-5 flex flex-wrap items-center gap-3"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex-1 min-w-44 h-11 rounded-xl bg-slate-100" />
        <div className="flex gap-2">
          <div className="h-8 w-16 rounded-full bg-slate-200" />
          <div className="h-8 w-24 rounded-full bg-slate-200" />
          <div className="h-8 w-20 rounded-full bg-slate-200" />
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
        {/* Table Header */}
        <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
          <div className="grid grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 rounded bg-slate-200" />
            ))}
          </div>
        </div>

        {/* Table Rows */}
        <div className="divide-y divide-slate-100">
          {[...Array(8)].map((_, rowIndex) => (
            <div key={rowIndex} className="px-4 py-4">
              <div className="grid grid-cols-5 gap-4 items-center">
                {/* Time */}
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-slate-200" />
                  <div className="space-y-1 flex-1">
                    <div className="h-4 w-16 rounded bg-slate-200" />
                    <div className="h-3 w-20 rounded bg-slate-200" />
                  </div>
                </div>

                {/* Customer */}
                <div className="space-y-1">
                  <div className="h-4 w-32 rounded bg-slate-200" />
                  <div className="h-3 w-28 rounded bg-slate-200" />
                </div>

                {/* Type */}
                <div className="h-4 w-24 rounded bg-slate-200" />

                {/* Doctor */}
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-slate-200" />
                  <div className="h-4 w-28 rounded bg-slate-200" />
                </div>

                {/* Status */}
                <div className="flex items-center justify-between">
                  <div className="h-6 w-20 rounded-full bg-slate-200" />
                  <div className="h-8 w-8 rounded-lg bg-slate-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Skeleton */}
      <div className="mt-4 flex items-center justify-between px-2">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="h-4 w-48 rounded bg-slate-200" />
      </div>
    </div>
  );
}
