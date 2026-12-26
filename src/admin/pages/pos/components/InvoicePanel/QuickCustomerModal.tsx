import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useCreateCustomer } from "@/admin/hooks/useCustomers";
import { inputCls, labelCls } from "./helpers/constants";

interface Props {
  onClose: () => void;
  onCreated: (c: { id: number; name: string; phone: string }) => void;
}

export function QuickCustomerModal({ onClose, onCreated }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const create = useCreateCustomer();
  const phoneOk = /^05\d{8}$/.test(phone);

  function save() {
    if (!name.trim() || !phoneOk || create.isPending) return;
    create.mutate(
      { name: name.trim(), phone, health_data_consent: true },
      {
        onSuccess: res => {
          const c = res.data.customer;
          onCreated({ id: c.id, name: c.name, phone: c.phone });
          onClose();
        },
      }
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-white p-6" dir="rtl" onClick={e => e.stopPropagation()}>
        <div className="mb-1 flex items-start justify-between">
          <h3 className="text-lg font-bold text-slate-800">عميل جديد سريع</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-4 border-b border-slate-100 pb-4 text-xs text-slate-400">
          الاسم والجوال فقط، أكمل الهوية والتأمين لاحقًا من ملف العميل.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>
              اسم العميل <span className="text-red-500">*</span>
            </label>
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              className={cn(inputCls, "py-2.5 text-sm")}
            />
          </div>
          <div>
            <label className={labelCls}>
              رقم الجوال <span className="text-red-500">*</span>
            </label>
            <input
              dir="ltr"
              value={phone}
              onChange={e => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="05XXXXXXXX"
              className={cn(inputCls, "py-2.5 text-sm")}
            />
            <p className="mt-1 text-[11px] text-slate-400">رقم جوال سعودي من 10 أرقام يبدأ بـ 05</p>
          </div>
        </div>
        {create.isError && (
          <p className="mt-3 text-xs text-red-500">
            {(create.error as Error)?.message ?? "تعذر حفظ العميل"}
          </p>
        )}
        <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
          <button
            onClick={save}
            disabled={!name.trim() || !phoneOk || create.isPending}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
          >
            {create.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            حفظ واختيار العميل
          </button>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
