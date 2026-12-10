interface HoldModalProps {
  isOpen: boolean;
  holdLabel: string;
  onLabelChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
  isSaving: boolean;
  error?: string;
}

export function HoldModal({
  isOpen,
  holdLabel,
  onLabelChange,
  onSave,
  onClose,
  isSaving,
  error,
}: HoldModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6" dir="rtl" onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-lg font-bold text-slate-800">تعليق السلة</h3>
        <p className="mb-4 text-xs text-slate-500">أدخل اسمًا تعرف به هذه السلة لاحقًا</p>
        <input
          autoFocus
          value={holdLabel}
          onChange={e => onLabelChange(e.target.value)}
          placeholder="مثال: عميل الساعة 3 مساءً"
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-400 text-right"
        />
        {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
        <div className="mt-5 flex gap-2">
          <button
            onClick={onSave}
            disabled={!holdLabel.trim() || isSaving}
            className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
          >
            {isSaving ? "جاري الحفظ..." : "حفظ وتعليق"}
          </button>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
