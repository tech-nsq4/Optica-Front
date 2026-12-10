import { ChevronDown, Phone, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { Field } from "../../ui/Field";
import { SEL, SCROLL } from "../../ui/styles";

interface Customer {
  id: number;
  name: string;
  phone: string;
}

interface Props {
  search: string;
  setSearch: (v: string) => void;
  selectedC: Customer | null;
  setSelectedC: (c: Customer | null) => void;
  open: boolean;
  setOpen: (v: boolean) => void;
  customers: Customer[];
  isLoading: boolean;
}

export function CustomerField({
  search, setSearch, selectedC, setSelectedC, open, setOpen, customers, isLoading,
}: Props) {
  return (
    <Field label="العميل *">
      <div className="relative">
        <input
          type="text"
          value={search}
          dir="rtl"
          onChange={e => {
            setSearch(e.target.value);
            setSelectedC(null);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="ابحث باسم العميل أو جواله"
          className={SEL}
        />

        <ChevronDown className={cn(
          "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 transition-transform",
          open && "rotate-180"
        )} />

        {open && !selectedC && (
          <div className={cn(
            "absolute inset-x-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg",
            SCROLL
          )}>
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-4 text-sm text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" />جاري التحميل...
              </div>
            ) : customers.length === 0 ? (
              <p className="py-3 text-center text-sm text-slate-400">لا يوجد عملاء</p>
            ) : customers.map(c => (
              <button
                key={c.id}
                type="button"
                onMouseDown={e => e.preventDefault()}
                onClick={() => {
                  setSelectedC(c);
                  setSearch(c.name);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-right text-sm transition hover:bg-indigo-50 cursor-pointer"
              >
                <span className="font-medium text-slate-700">{c.name}</span>
                <span dir="ltr" className="text-xs text-slate-400">{c.phone}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedC && (
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
          <Phone className="h-3 w-3 text-slate-300" />
          <span dir="ltr">{selectedC.phone}</span>
        </p>
      )}
    </Field>
  );
}
