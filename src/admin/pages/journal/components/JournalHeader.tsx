import { BookOpen } from "lucide-react";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

export function JournalHeader({ isFetching }: { isFetching: boolean }) {
  return (
    <div
      className="rounded-2xl bg-white px-6 py-6 mb-5 border border-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
            <BookOpen className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">دليل الحسابات</h1>
            <p className="text-sm text-slate-500">
              عرض الحسابات المحاسبية والأرصدة
            </p>
          </div>
        </div>

        {/* Loading indicator */}
        {isFetching && (
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
            جاري التحديث
          </div>
        )}
      </div>
    </div>
  );
}
