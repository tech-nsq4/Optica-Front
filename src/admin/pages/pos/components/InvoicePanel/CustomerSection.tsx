import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Check, Plus, Search, ShieldCheck, ShieldAlert, UserRound } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { POSCustomer } from "@/admin/services/pos.service";
import { labelCls } from "./helpers/constants";

interface Props {
  customers: POSCustomer[];
  selectedCustomer: POSCustomer | null;
  onSelectCustomer: (customer: POSCustomer | null) => void;
  onShowQuick: () => void;
  needsCustomer: boolean;
  hasInsurance: boolean;
}

const SH = "shadow-[0_1px_2px_rgba(15,23,42,.06),0_6px_18px_-6px_rgba(15,23,42,.16)]";
const POP = "shadow-[0_4px_8px_rgba(15,23,42,.06),0_24px_48px_-12px_rgba(15,23,42,.28)]";

const sar = (n: number) => (n / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const initials = (n: string) => n.trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2);

function Avatar({ name }: { name?: string }) {
  return name ? (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
      {initials(name)}
    </span>
  ) : (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
      <UserRound className="h-4 w-4" />
    </span>
  );
}

export function CustomerSection({ customers, selectedCustomer, onSelectCustomer, onShowQuick, needsCustomer, hasInsurance }: Props) {
  const [custQ, setCustQ] = useState("");
  const [showCustomers, setShowCustomers] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const customerId = selectedCustomer?.id ?? null;

  const closeDropdown = () => {
    setShowCustomers(false);
    setCustQ("");
  };

  // قفل القائمة لما المستخدم يدوس بره أو يضغط Escape
  useEffect(() => {
    if (!showCustomers) return;
    const onClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) closeDropdown();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDropdown();
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [showCustomers]);

  const filtered = useMemo(() => {
    const q = custQ.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(c => c.name.toLowerCase().includes(q) || (c.phone ?? "").toLowerCase().includes(q));
  }, [customers, custQ]);

  const options = [{ id: null as number | null, name: "عميل نقدي", phone: "" }, ...filtered];

  const insurance = selectedCustomer?.insurance ?? null;
  const remaining = insurance ? Math.max(0, insurance.ceiling - insurance.used_this_year) : 0;
  const usedPct = insurance && insurance.ceiling > 0 ? Math.min(100, (insurance.used_this_year / insurance.ceiling) * 100) : 0;
  const warn = needsCustomer && !customerId;

  return (
    <div>
      <span className={labelCls}>
        العميل {needsCustomer && <span className="text-red-500">*</span>}
      </span>

      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => (showCustomers ? closeDropdown() : setShowCustomers(true))}
          className={cn(
            "flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2.5 text-right transition",
            SH,
            warn ? "bg-amber-50 ring-2 ring-amber-200" : "bg-white",
            showCustomers && "ring-2 ring-indigo-300"
          )}
        >
          <Avatar name={selectedCustomer?.name} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-slate-900">{selectedCustomer?.name ?? "عميل نقدي"}</span>
            <span className="block text-xs text-slate-500">
              {selectedCustomer?.phone ? <bdi dir="ltr">{selectedCustomer.phone}</bdi> : "بدون بيانات"}
            </span>
          </span>
          <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", showCustomers && "rotate-180")} />
        </button>

        {showCustomers && (
          <div className={cn("absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl bg-white p-2", POP)}>
            <div className="relative mb-1.5">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                autoFocus
                value={custQ}
                onChange={e => setCustQ(e.target.value)}
                placeholder="ابحث بالاسم أو الجوال"
                className="w-full rounded-xl bg-slate-100 py-2 pl-3 pr-9 text-xs outline-none focus:bg-slate-50"
              />
            </div>

            {options.map(c => (
              <button
                type="button"
                key={c.id ?? "cash"}
                onClick={() => {
                  onSelectCustomer(customers.find(x => x.id === c.id) ?? null);
                  closeDropdown();
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2 text-right transition",
                  customerId === c.id ? "bg-indigo-50" : "hover:bg-slate-50"
                )}
              >
                <Avatar name={c.id === null ? undefined : c.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-slate-800">{c.name}</span>
                  {c.phone && <span className="block text-[11px] text-slate-500"><bdi dir="ltr">{c.phone}</bdi></span>}
                </span>
                {customerId === c.id && <Check className="h-4 w-4 text-indigo-600" />}
              </button>
            ))}

            {custQ.trim() && filtered.length === 0 && (
              <p className="px-3 py-3 text-center text-[11px] text-slate-400">لا توجد نتائج</p>
            )}
          </div>
        )}
      </div>

      {insurance && (
        <div className={cn("mt-3 rounded-2xl p-3", SH, hasInsurance ? "bg-gradient-to-br from-indigo-50 to-white" : "bg-rose-50")}>
          <div className="flex items-center gap-2.5">
            <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white", hasInsurance ? "bg-indigo-600" : "bg-rose-500")}>
              {hasInsurance ? <ShieldCheck className="h-[18px] w-[18px]" /> : <ShieldAlert className="h-[18px] w-[18px]" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold text-slate-800">{insurance.company || "—"}</span>
              <span className="block text-[11px] text-slate-500">فئة {insurance.tier || "—"}</span>
            </span>
            <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-bold", hasInsurance ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700")}>
              {hasInsurance ? "سارية" : "منتهية"}
            </span>
          </div>

          {hasInsurance ? (
            <>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-indigo-100">
                <div className="h-full rounded-full bg-gradient-to-l from-indigo-500 to-violet-500" style={{ width: `${usedPct}%` }} />
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                <Stat label="السقف" value={sar(insurance.ceiling)} />
                <Stat label="المستهلك" value={sar(insurance.used_this_year)} />
                <Stat label="المتبقي" value={sar(remaining)} strong />
              </div>
            </>
          ) : (
            <p className="mt-2 text-[11px] font-medium text-rose-600">تاريخ الانتهاء: {insurance.expiry_date || "—"}</p>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onShowQuick}
        className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
      >
        <Plus className="h-3.5 w-3.5" /> عميل جديد سريع
      </button>
    </div>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-xl bg-white px-1 py-1.5 shadow-sm">
      <p className="text-[10px] text-slate-400">{label}</p>
      <p className={cn("text-[11px] font-extrabold", strong ? "text-indigo-700" : "text-slate-700")}>{value}</p>
      <p className="text-[9px] text-slate-400">ر.س</p>
    </div>
  );
}