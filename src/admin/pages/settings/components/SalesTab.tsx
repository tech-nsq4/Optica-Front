import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn }           from "@/shared/lib/utils";
import { SHADOW }       from "../settingsData";
import { SectionCard }  from "./shared/SectionCard";
import { SaveButton }   from "./shared/SaveButton";
import { Toggle }       from "./shared/Toggle";

const priceOptions = ["بدون ضريبة (تُضاف عند البيع)", "شاملة الضريبة", "كلاهما"];

export function SalesTab() {
  const [maxDiscount,    setMaxDiscount]    = useState("10");
  const [defaultDeposit, setDefaultDeposit] = useState("50");
  const [returnDays,     setReturnDays]      = useState("7");
  const [examReminder,   setExamReminder]   = useState("365");
  const [printReceipt,   setPrintReceipt]   = useState(true);
  const [printLabCard,   setPrintLabCard]   = useState(true);
  const [priceDisplay,   setPriceDisplay]   = useState(priceOptions[0]);
  const [showPriceDrop,  setShowPriceDrop]  = useState(false);

  return (
    <div className="space-y-5">
      <SectionCard title="الضريبة">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-400 mb-1 text-right">نسبة ضريبة القيمة المضافة</p>
            <input readOnly value="15%" className="w-full rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm text-slate-400 text-right cursor-default" />
            <p className="text-[11px] text-slate-400 mt-1 text-right">تُدار مركزياً من المنصة عند أي تقييم نظامي</p>
          </div>
          <div className="relative">
            <p className="text-xs text-slate-400 mb-1 text-right">الأسعار المعروضة</p>
            <button onClick={() => setShowPriceDrop(v => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 hover:border-indigo-300 transition cursor-pointer">
              <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", showPriceDrop && "rotate-180")} />
              <span>{priceDisplay}</span>
            </button>
            {showPriceDrop && (
              <div className="absolute top-full right-0 left-0 z-20 mt-1 rounded-xl border border-slate-100 bg-white py-1" style={{ boxShadow: SHADOW }}>
                {priceOptions.map(opt => (
                  <button key={opt} onClick={() => { setPriceDisplay(opt); setShowPriceDrop(false); }}
                    className={cn("flex w-full items-center px-4 py-2 text-sm transition cursor-pointer text-right", opt === priceDisplay ? "bg-indigo-50 text-indigo-600 font-semibold" : "text-slate-700 hover:bg-slate-50")}>
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </SectionCard>

      <SectionCard title="الخصومات والعربون">
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "أقصى خصم للكاشير",               value: maxDiscount,    onChange: setMaxDiscount,    suffix: "%" },
            { label: "العربون الافتراضي لطلب النظارة",  value: defaultDeposit, onChange: setDefaultDeposit, suffix: "%" },
            { label: "مهلة الاسترجاع للإطارات",          value: returnDays,     onChange: setReturnDays,     suffix: "أيام" },
            { label: "تذكير الفحص الدوري بعد",          value: examReminder,   onChange: setExamReminder,   suffix: "يوم" },
          ].map(f => (
            <div key={f.label}>
              <p className="text-xs text-slate-400 mb-1 text-right">{f.label}</p>
              <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden">
                <span className="bg-slate-50 px-3 py-2.5 text-sm text-slate-400 border-r border-slate-200">{f.suffix}</span>
                <input type="number" value={f.value} onChange={e => f.onChange(e.target.value)}
                  className="flex-1 px-3 py-2.5 text-sm text-slate-700 outline-none focus:bg-indigo-50 transition text-right" />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="الطباعة">
        <div className="space-y-3">
          {[
            { label: "طباعة إيصال 80mm تلقائياً بعد البيع", value: printReceipt, toggle: () => setPrintReceipt(v => !v) },
            { label: "طباعة بطاقة الطلب للمعمل مع الوصفة", value: printLabCard, toggle: () => setPrintLabCard(v => !v) },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between">
              <Toggle checked={item.value} onChange={item.toggle} />
              <span className="text-sm text-slate-700">{item.label}</span>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="flex justify-start"><SaveButton /></div>
    </div>
  );
}
