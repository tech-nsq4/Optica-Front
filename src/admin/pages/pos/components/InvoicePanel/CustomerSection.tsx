import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Check, Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { POSCustomer } from "@/admin/services/pos.service";
import { labelCls } from "./helpers/constants";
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
  const dropdownRef = useRef<HTMLDivElement>(null);
  const customerId = selectedCustomer?.id ?? null;

  // قفل القائمة لما المستخدم يدوس بره أو يضغط Escape
  useEffect(() => {
    if (!showCustomers) return;

    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowCustomers(false);
        setCustQ("");
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowCustomers(false);
        setCustQ("");
      }
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [showCustomers]);

  // تصفية العملاء بالاسم أو الجوال
  const filteredCustomers = useMemo(() => {
    const q = custQ.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        (c.phone ?? "").toLowerCase().includes(q)
    );
  }, [customers, custQ]);

  const closeDropdown = () => {
    setShowCustomers(false);
    setCustQ("");
  };

  const options = [
    { id: null as number | null, name: "عميل نقدي", phone: "" },
    ...filteredCustomers,
  ];

  const insurance = selectedCustomer?.insurance ?? null;
  const remaining = insurance
    ? Math.max(0, insurance.ceiling - insurance.used_this_year)
    : 0;

  return (
    <div>
      <span className={labelCls}>
        العميل {needsCustomer && <span className="text-red-500">*</span>}
      </span>

      {/* الحقل + القائمة في wrapper لوحدهم عشان القائمة تنزل تحت الحقل مباشرة */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => (showCustomers ? closeDropdown() : setShowCustomers(true))}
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
          <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-lg border border-slate-300 bg-white p-1 shadow-lg">
            <input
              autoFocus
              value={custQ}
              onChange={e => setCustQ(e.target.value)}
              placeholder="ابحث بالاسم أو الجوال"
              className="mb-1 w-full rounded-md border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-indigo-400"
            />

            {options.map(c => (
              <button
                type="button"
                key={c.id ?? "cash"}
                onClick={() => {
                  const picked = customers.find(x => x.id === c.id) ?? null;
                  onSelectCustomer(picked);
                  closeDropdown();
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

            {custQ.trim() && filteredCustomers.length === 0 && (
              <p className="px-3 py-2 text-center text-[11px] text-slate-400">
                لا توجد نتائج
              </p>
            )}
          </div>
        )}
      </div>

      {insurance && (
        <div className="mt-2 space-y-1">
          <p
            className={cn(
              "text-right text-[11px]",
              hasInsurance ? "text-indigo-700" : "text-rose-600"
            )}
          >
            تأمين: {insurance.company || "—"} · {insurance.tier || "—"}
            {!hasInsurance && " (منتهية)"}
          </p>
          {hasInsurance && (
            <p className="text-right text-[10px] text-slate-500">
              السقف: {(insurance.ceiling / 100).toFixed(2)} ر.س
              {" · "}
              المستهلك: {(insurance.used_this_year / 100).toFixed(2)} ر.س
              {" · "}
              <span className="font-semibold text-indigo-600">
                المتبقي: {(remaining / 100).toFixed(2)} ر.س
              </span>
            </p>
          )}
          {!hasInsurance && (
            <p className="text-right text-[10px] text-rose-600">
              تاريخ الانتهاء: {insurance.expiry_date || "—"}
            </p>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onShowQuick}
        className="mt-2 flex items-center gap-1 text-xs font-bold text-indigo-700 cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" /> عميل جديد سريع
      </button>
    </div>
  );
}