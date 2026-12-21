import { useState } from "react";
import { X } from "lucide-react";
import { SHADOW } from "./InvoicePanel/helpers/constants";

interface Props {
  onClose: () => void;
  onScan: (code: string) => void;
}

export function BarcodeModal({ onClose, onScan }: Props) {
  const [code, setCode] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (code.trim()) { onScan(code.trim()); onClose(); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6" style={{ boxShadow: SHADOW }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"><X className="h-4 w-4" /></button>
          <h3 className="text-base font-bold text-slate-800">إدخال الباركود</h3>
        </div>
        <p className="text-xs text-slate-400 text-right mb-3">
          وجّه قارئ الباركود هنا، أو اكتب رمز الصنف واضغط Enter. جرب:{" "}
          <span className="font-mono text-indigo-500">FR-0K8046</span>
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            autoFocus type="text" value={code}
            onChange={e => setCode(e.target.value)}
            placeholder="FR-XXXX  8056597"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 placeholder:text-slate-300 outline-none focus:border-indigo-400 focus:bg-white transition font-mono tracking-widest text-right"
            dir="ltr"
          />
          <button type="submit" disabled={!code.trim()}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-40">
            إضافة
          </button>
        </form>
      </div>
    </div>
  );
}
