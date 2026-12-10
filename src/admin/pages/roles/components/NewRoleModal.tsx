import { useState } from "react";
import { X, ChevronDown, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW, MOCK_ROLES } from "../rolesData";

interface Props {
  onClose:  () => void;
  onCreate: (name: string, basedOn: string) => void;
}

export function NewRoleModal({ onClose, onCreate }: Props) {
  const [name,    setName]    = useState("");
  const [basedOn, setBasedOn] = useState(MOCK_ROLES[2].id); // أخصائي بصريات
  const [open,    setOpen]    = useState(false);
  const [created, setCreated] = useState(false);

  const baseLabel = MOCK_ROLES.find(r => r.id === basedOn)?.name ?? "";

  function handleCreate() {
    if (!name.trim()) return;
    setCreated(true);
    setTimeout(() => { onCreate(name.trim(), basedOn); onClose(); }, 700);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <button onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-400 hover:bg-slate-50 transition cursor-pointer">
            <X className="h-4 w-4" />
          </button>
          <h2 className="text-base font-bold text-slate-800">دور جديد</h2>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Role name */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">
              اسم الدور <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="مثال: كاشير أول"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:bg-white transition text-right placeholder:text-slate-300"
            />
          </div>

          {/* Based on */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1.5 text-right">ابدأ بصلاحيات</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpen(v => !v)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 hover:border-indigo-300 hover:bg-white transition cursor-pointer">
                <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")} />
                <span>{baseLabel}</span>
              </button>
              {open && (
                <div className="absolute top-full right-0 left-0 z-20 mt-1 rounded-xl border border-slate-100 bg-white py-1"
                  style={{ boxShadow: SHADOW }}>
                  {MOCK_ROLES.filter(r => !r.isSystem).map(r => (
                    <button key={r.id} type="button"
                      onClick={() => { setBasedOn(r.id); setOpen(false); }}
                      className={cn(
                        "flex w-full items-center justify-between px-4 py-2 text-sm transition cursor-pointer",
                        basedOn === r.id ? "bg-indigo-50 text-indigo-600 font-semibold" : "text-slate-700 hover:bg-slate-50"
                      )}>
                      {basedOn === r.id && <Check className="h-3.5 w-3.5" />}
                      <span className="flex-1 text-right">{r.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 border-t border-slate-100 px-5 py-4 flex-row-reverse">
          <button
            onClick={handleCreate}
            disabled={!name.trim() || created}
            className={cn(
              "flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition cursor-pointer active:scale-95",
              created
                ? "bg-emerald-500 text-white"
                : "bg-indigo-700 text-white hover:bg-indigo-600 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
            )}>
            {created ? <><Check className="h-4 w-4" />تم</> : "إنشاء"}
          </button>
          <button onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
