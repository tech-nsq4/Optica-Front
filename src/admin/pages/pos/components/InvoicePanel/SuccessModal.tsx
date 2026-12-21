import { CheckCircle2, Printer, Plus } from "lucide-react";

interface Props {
  invoice: {
    number: string;
    order?: { id: number } | null;
  };
  onReset: () => void;
}

export function SuccessModal({ invoice, onReset }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" dir="rtl">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100">
          <CheckCircle2 className="h-8 w-8 text-indigo-600" />
        </div>
        <h3 className="text-lg font-extrabold text-slate-800">تمت العملية</h3>
        <p className="mt-1 text-sm text-slate-500">
          فاتورة <b>{invoice.number}</b>
          {invoice.order?.id != null && (
            <>
              {" "}· طلب معمل <b className="text-indigo-700">J-{invoice.order.id}</b>
            </>
          )}
        </p>
        <div className="mt-5 flex gap-2">
          <button
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 cursor-pointer"
          >
            <Printer className="h-4 w-4" /> الفاتورة
          </button>
          <button
            onClick={onReset}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 py-2.5 text-xs font-bold text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" /> فاتورة جديدة
          </button>
        </div>
      </div>
    </div>
  );
}
