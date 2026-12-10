import { SHADOW } from "..";

interface Props {
  lateCount: number;
  todayCount: number;
}

export function OrdersHeader({ lateCount, todayCount }: Props) {
  return (
    <div className="rounded-2xl bg-white px-6 py-5 mb-5" style={{ boxShadow: SHADOW }}>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-800">طلبات النظارات</h1>
        <p className="text-sm text-slate-400">
          كل نظارة طبية تمر بهذه المراحل حق يستلمها العميل. الطلب يُنشأ تلقائياً من نقطة البيع.
        </p>
      </div>

      {/* Badges */}
      {(todayCount > 0 || lateCount > 0) && (
        <div className="flex gap-2 mt-4">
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
        </div>
      )}
    </div>
  );
}
