import { useState } from "react";
import { X, AlertCircle } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "../customersData";

interface Props {
  onClose: () => void;
  onFull:  () => void;
}

interface DuplicateCustomer {
  name: string;
}

export function QuickAddModal({ onClose, onFull }: Props) {
  const [name,  setName]  = useState("");
  const [phone, setPhone] = useState("");
  const [saved, setSaved] = useState(false);
  const [duplicate, _setDuplicate] = useState<DuplicateCustomer | null>(null);

  // TODO: Check for duplicate phone in real customers from API
  // _setDuplicate will be used when API lookup is implemented

  function handleSave() {
    if (!name.trim() || !phone.trim() || duplicate) return;
    setSaved(true);
    setTimeout(onClose, 900);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white" style={{ boxShadow: SHADOW }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <button onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-400 hover:bg-slate-50 transition cursor-pointer">
            <X className="h-4 w-4" />
          </button>
          <div className="text-right">
            <h2 className="text-base font-bold text-slate-800">عميل جديد سريع</h2>
            <p className="text-xs text-slate-400 mt-0.5">الاسم والجوال فقط. أكمل الهوية والتأمين لاحقاً من ملفه.</p>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">
              اسم العميل <span className="text-red-500">*</span>
            </label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="مثال: سارة العتيبي"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:bg-white transition text-right placeholder:text-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">
              رقم الجوال <span className="text-red-500">*</span>
            </label>
            <input type="text" value={phone} onChange={e => setPhone(e.target.value)}
              placeholder="05XXXXXXXX" dir="ltr"
              className={cn(
                "w-full rounded-xl border bg-slate-50 px-4 py-2.5 text-sm outline-none focus:bg-white transition text-left placeholder:text-slate-300",
                duplicate ? "border-amber-400 text-amber-700" : "border-slate-200 text-slate-700 focus:border-indigo-400"
              )}
            />
          </div>
        </div>

        {/* Duplicate warning */}
        {duplicate && (
          <div className="mx-5 mb-4 flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3">
            <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700 text-right leading-relaxed">
              يوجد عميل بنفس الجوال: <span className="font-bold">{duplicate?.name ?? 'عميل موجود'}</span>.{" "}
              <button onClick={onClose} className="underline font-semibold cursor-pointer hover:text-amber-900 transition">
                افتح ملفه بدل إنشاء ملف مكرر.
              </button>
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-start gap-2 border-t border-slate-100 px-5 py-4 flex-row-reverse">
          <button onClick={handleSave}
            disabled={!name.trim() || !phone.trim() || !!duplicate || saved}
            className={cn(
              "flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition cursor-pointer active:scale-95",
              saved
                ? "bg-emerald-500 text-white"
                : "bg-indigo-700 text-white hover:bg-indigo-600 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
            )}>
            {saved ? "✓ تم الحفظ" : "حفظ"}
          </button>
          <button onClick={onFull}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
            النموذج الكامل
          </button>
          <button onClick={onClose} className="mr-auto text-sm text-slate-400 hover:text-slate-600 transition cursor-pointer">
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
