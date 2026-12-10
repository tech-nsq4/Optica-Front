import { ChevronDown } from "lucide-react";
import { RETURN_REASONS } from "../../hooks/useInvoiceReturn";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

interface ReturnReasonFormProps {
  reason: string;
  note: string;
  setReason: (val: string) => void;
  setNote: (val: string) => void;
}

export function ReturnReasonForm({
  reason,
  note,
  setReason,
  setNote,
}: ReturnReasonFormProps) {
  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Reason */}
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5 text-right">
            سبب الإرجاع <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <select
              value={reason}
              onChange={e => setReason(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-7 text-sm text-slate-700 outline-none cursor-pointer hover:bg-white transition focus:border-indigo-300 text-right"
            >
              <option value="">اختر السبب</option>
              {RETURN_REASONS.map(r => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5 text-right">
            ملاحظة
          </label>
          <input
            type="text"
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="تفاصيل إضافية (اختياري)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-300 focus:bg-white transition placeholder:text-slate-300 text-right"
          />
        </div>
      </div>
    </div>
  );
}
