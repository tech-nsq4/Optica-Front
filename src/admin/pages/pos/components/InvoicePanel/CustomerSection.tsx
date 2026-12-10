import { useState } from "react";
import { ChevronDown, Check, Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { POSCustomer } from "@/admin/services/pos.service";
import { labelCls, inputCls } from "./helpers/constants";
import { warnCls } from "./helpers/utils";

interface Props {
  customers: POSCustomer[];
  selectedCustomer: POSCustomer | null;
  onSelectCustomer: (customer: POSCustomer | null) => void;
  onShowQuick: () => void;
  needsCustomer: boolean;
  hasInsurance: boolean;
}

export function CustomerSection({
  customers,
  selectedCustomer,
  onSelectCustomer,
  onShowQuick,
  needsCustomer,
  hasInsurance,
}: Props) {
  const [custQ, setCustQ] = useState("");
  const [showCustomers, setShowCustomers] = useState(false);
  const customerId = selectedCustomer?.id ?? null;

  return (
    <div className="relative">
      <span className={labelCls}>
        العميل {needsCustomer && <span className="text-red-500">*</span>}
      </span>
      <button
        onClick={() => setShowCustomers(v => !v)}
        className={cn(
          "flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 cursor-pointer",
          showCustomers && "border-indigo-500 ring-2 ring-indigo-100",
          warnCls(needsCustomer && !customerId)
        )}
      >
        <span>
          {selectedCustomer
            ? `${selectedCustomer.name} · ${selectedCustomer.phone}`
            : "عميل نقدي"}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-slate-400 transition-transform",
            showCustomers && "rotate-180"
          )}
        />
      </button>

      {showCustomers && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-lg border border-slate-800 bg-white p-1 shadow-lg">
          <input
            value={custQ}
            onChange={e => setCustQ(e.target.value)}
            placeholder="ابحث بالاسم أو الجوال"
            className="mb-1 w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-indigo-400"
          />
          {[{ id: null as number | null, name: "عميل نقدي", phone: "" }, ...customers].map(c => (
            <button
              key={c.id ?? "cash"}
              onClick={() => {
                const picked = customers.find(x => x.id === c.id) ?? null;
                onSelectCustomer(picked);
                setShowCustomers(false);
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-3 py-2 text-xs cursor-pointer",
                customerId === c.id
                  ? "bg-indigo-50 text-indigo-800"
                  : "hover:bg-slate-50 text-slate-700"
              )}
            >
              <span>
                {c.name}
                {c.phone && (
                  <>
                    {" · "}
                    <span dir="ltr">{c.phone}</span>
                  </>
                )}
              </span>
              {customerId === c.id ? <Check className="h-3.5 w-3.5" /> : <span />}
            </button>
          ))}
        </div>
      )}

      {selectedCustomer?.insurance && (
        <p
          className={cn(
            "mt-1.5 text-right text-[11px]",
            hasInsurance ? "text-indigo-700" : "text-amber-600"
          )}
        >
          تأمين: {selectedCustomer.insurance.company} · {selectedCustomer.insurance.tier}
          {!hasInsurance && " (غير فعّال)"}
          {hasInsurance && (
            <>
              {" "}· المتبقي{" "}
              {((selectedCustomer.insurance.ceiling - selectedCustomer.insurance.used_this_year) / 100).toFixed(2)}{" "}
              ر.س
            </>
          )}
        </p>
      )}

      <button
        onClick={onShowQuick}
        className="mt-2 flex items-center gap-1 text-xs font-bold text-indigo-700 cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" /> عميل جديد سريع
      </button>
    </div>
  );
}
