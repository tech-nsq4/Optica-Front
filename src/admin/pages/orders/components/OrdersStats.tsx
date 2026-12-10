interface OrdersStatsProps {
  todayCount: number;
  lateCount: number;
}

export function OrdersStats({ todayCount, lateCount }: OrdersStatsProps) {
  return (
    <>
      {todayCount > 0 && (
        <span className="flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-600">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          {todayCount} موعدها اليوم
        </span>
      )}
      {lateCount > 0 && (
        <span className="flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-500">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
          {lateCount} متأخر
        </span>
      )}
    </>
  );
}
