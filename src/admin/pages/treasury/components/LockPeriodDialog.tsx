import { useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { useLockPeriod } from "@/admin/hooks/useTreasury";
import { useAppStore } from "@/shared/store/useAppStore";
import { todayBusinessDateKey } from "@/shared/utils/date";

export function LockPeriodDialog({
  lockedUntil,
  onClose,
  onSuccess,
}: {
  lockedUntil: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const mutation = useLockPeriod();
  const isOwner = useAppStore((state) => state.adminUser?.role?.is_owner === true);
  const [date, setDate] = useState(lockedUntil || todayBusinessDateKey());
  const [confirmation, setConfirmation] = useState<{ title: string; message: string } | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lockedUntil) {
      setConfirmation({
        title: "تأكيد قفل الفترة",
        message: `هيتم إقفال كل العمليات لحد ${date}. مش هينفع تضيف أو تعدل أو تحذف أي حاجة بتاريخ قبله.`,
      });
    } else if (date > lockedUntil) {
      setConfirmation({
        title: "تأكيد قفل الفترة",
        message: `هيتم إقفال كل العمليات لحد ${date}. مش هينفع تضيف أو تعدل أو تحذف أي حاجة بتاريخ قبله.`,
      });
    } else if (lockedUntil && date < lockedUntil) {
      if (!isOwner) return;
      const reopeningDate = new Date(`${date}T00:00:00`);
      reopeningDate.setDate(reopeningDate.getDate() + 1);
      const nextDate = `${reopeningDate.getFullYear()}-${String(reopeningDate.getMonth() + 1).padStart(2, "0")}-${String(reopeningDate.getDate()).padStart(2, "0")}`;
      setConfirmation({
        title: "تأكيد إعادة فتح الفترة",
        message: `هيتم إعادة فتح الفترة من ${nextDate} لحد ${lockedUntil}، والعمليات فيها هتبقى قابلة للتعديل تاني.`,
      });
      return;
    } else {
      mutation.mutate({ date }, { onSuccess });
    }
  };
  const mutationError = mutation.error instanceof Error ? mutation.error.message : "تعذر قفل الفترة المحاسبية";
  const displayError = mutationError.includes("Only the account owner can reopen a locked period.")
    ? "إعادة فتح فترة مقفولة متاحة لمالك الحساب بس."
    : mutationError;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="lock-period-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
        dir="rtl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="lock-period-title" className="text-lg font-bold text-slate-900">
            قفل الفترة المحاسبية
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 disabled:opacity-50"
          >
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>

        <div className="mb-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            سيتم رفض أي تسجيل أو تعديل بتاريخ أسبق من تاريخ القفل. راجع التاريخ قبل التأكيد.
            {lockedUntil && (
              <span className="mt-1 block font-semibold">
                القفل الحالي حتى {lockedUntil}
              </span>
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            إقفال الحركات حتى تاريخ
            <input
              autoFocus
              type="date"
              value={date}
              min={!isOwner && lockedUntil ? lockedUntil : undefined}
              onChange={(event) => setDate(event.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          {!isOwner && (
            <p className="text-xs text-slate-500">
              إعادة فتح فترة مقفولة متاحة لمالك الحساب بس.
            </p>
          )}

          {mutation.isError && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {displayError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={mutation.isPending}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              رجوع
            </button>
            <button
              type="submit"
              disabled={mutation.isPending || !date || (!isOwner && !!lockedUntil && date < lockedUntil)}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              تأكيد القفل
            </button>
          </div>
        </form>
      </section>
      {confirmation && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/45 p-4" onClick={(event) => event.stopPropagation()} onMouseDown={(event) => event.target === event.currentTarget && !mutation.isPending && setConfirmation(null)}>
          <section role="alertdialog" aria-modal="true" aria-labelledby="period-confirm-title" className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl" dir="rtl">
            <div className="flex items-start gap-3 border-b border-amber-100 bg-amber-50 px-5 py-4 text-amber-900">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-100"><AlertTriangle className="h-5 w-5" /></span>
              <div><h3 id="period-confirm-title" className="font-bold">{confirmation.title}</h3><p className="mt-1 text-sm leading-6">راجع أثر العملية قبل المتابعة.</p></div>
            </div>
            <p className="px-5 py-5 text-sm leading-7 text-slate-700">{confirmation.message}</p>
            <div className="flex justify-start gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4">
              <button type="button" disabled={mutation.isPending} onClick={() => setConfirmation(null)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">رجوع</button>
              <button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate({ date }, { onSuccess })} className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-50">{confirmation.title.includes("إعادة فتح") ? "تأكيد إعادة الفتح" : "تأكيد القفل"}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
