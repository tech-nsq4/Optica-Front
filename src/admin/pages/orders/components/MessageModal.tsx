import { useState } from "react";
import { Loader2, ChevronDown } from "lucide-react";
import { ModalShell } from "./ModalShell";
import { ErrorBox } from "./ErrorBox";
import { SELECT_CLS, MSG_TEMPLATES, customerName, type GlassesOrder } from "..";
import type { NotifyPayload } from "@/admin/services/orders.service";

interface MessageModalProps {
  order: GlassesOrder;
  isSending: boolean;
  error: string | null;
  onSend: (payload: NotifyPayload) => void;
  onClose: () => void;
}

export function MessageModal({
  order,
  isSending,
  error,
  onSend,
  onClose,
}: MessageModalProps) {
  const name = customerName(order.customer);
  const [tpl, setTpl] = useState(MSG_TEMPLATES[0].key);
  const [body, setBody] = useState(() =>
    MSG_TEMPLATES[0].body(name, order.id, order.branch)
  );

  function handleTpl(key: string) {
    setTpl(key);
    const found = MSG_TEMPLATES.find((t) => t.key === key);
    if (found) setBody(found.body(name, order.id, order.branch));
  }

  return (
    <ModalShell
      title="مراسلة العميل"
      onClose={onClose}
      busy={isSending}
      footer={
        <>
          <button
            type="button"
            onClick={() => onSend({ message: body })}
            disabled={!body.trim() || isSending}
            className="flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white transition cursor-pointer active:scale-95 hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            {isSending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> جاري الإرسال...
              </>
            ) : (
              "إرسال"
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={isSending}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            إلغاء
          </button>
        </>
      }
    >
      <div>
        <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">
          القالب
        </label>
        <div className="relative">
          <select
            value={tpl}
            onChange={(e) => handleTpl(e.target.value)}
            className={SELECT_CLS}
          >
            {MSG_TEMPLATES.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        </div>
      </div>

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={5}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 outline-none focus:border-indigo-300 focus:bg-white transition resize-none text-right leading-relaxed"
        placeholder="اكتب رسالتك هنا..."
      />

      {error && <ErrorBox message={error} />}
    </ModalShell>
  );
}
