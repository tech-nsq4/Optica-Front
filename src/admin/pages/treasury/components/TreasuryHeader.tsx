import { Plus, Calendar, ArrowLeftRight, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function TreasuryHeader({
  fromDate,
  toDate,
  isFetching,
  isLoading,
  onFromDateChange,
  onToDateChange,
  onAddEntryClick,
  onAddSettlementClick,
  onLockPeriodClick,
  canManage,
  canCardSettle,
  canLockPeriod,
}: {
  fromDate: string;
  toDate: string;
  isFetching: boolean;
  isLoading: boolean;
  onFromDateChange: (v: string) => void;
  onToDateChange: (v: string) => void;
  onAddEntryClick: () => void;
  onAddSettlementClick: () => void;
  onLockPeriodClick: () => void;
  canManage: boolean;
  canCardSettle: boolean;
  canLockPeriod: boolean;
}) {
  return (
    <div
      className="rounded-2xl bg-white px-6 py-6 mb-5 border border-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      {/* Title and actions */}
      <div className="relative mb-6 flex min-h-11 items-center justify-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">الخزينة</h1>
          <p className="text-sm text-slate-500">
            إدارة الحركات النقدية والتسويات المالية
          </p>
        </div>
        {(canManage || canCardSettle) && (
          <div className="flex items-center gap-2">
            {canManage && <button
              onClick={onAddSettlementClick}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-all"
            >
              <ArrowLeftRight className="h-4 w-4" />
              <span>تسوية مزود</span>
            </button>}
            {canCardSettle && <Link
              to="/treasury/card-settlements"
              className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition-all"
            >
              <ArrowLeftRight className="h-4 w-4" />
              <span>تسوية مدى والبطاقات</span>
            </Link>}
            {canManage && <button
              onClick={onAddEntryClick}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-all shadow-sm"
            >
              <Plus className="h-4 w-4" />
              <span>قيد جديد</span>
            </button>}
          </div>
        )}
        {canLockPeriod && (
          <button
            type="button"
            onClick={onLockPeriodClick}
            className="absolute left-0 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 transition-all"
          >
            <LockKeyhole className="h-4 w-4" />
            <span>قفل الفترة</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-slate-100">
        {/* Date range */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <Calendar className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => onFromDateChange(e.target.value)}
              className="w-[130px] bg-transparent text-sm text-slate-700 focus:outline-none"
              placeholder="من تاريخ"
            />
          </div>
          <span className="text-slate-400 text-sm">إلى</span>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <Calendar className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={toDate}
              onChange={(e) => onToDateChange(e.target.value)}
              className="w-[130px] bg-transparent text-sm text-slate-700 focus:outline-none"
              placeholder="إلى تاريخ"
            />
          </div>
        </div>

        {/* Loading indicator */}
        {isFetching && !isLoading && (
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
            جاري التحديث
          </div>
        )}
      </div>
    </div>
  );
}
