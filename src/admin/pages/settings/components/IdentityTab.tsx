import { useState } from "react";
import { Upload } from "lucide-react";
import { cn }           from "@/shared/lib/utils";
import { COLOR_OPTIONS } from "../settingsData";
import { SectionCard }  from "./shared/SectionCard";
import { SaveButton }   from "./shared/SaveButton";
import { useAppStore }  from "@/shared/store/useAppStore";

export function IdentityTab() {
  const { brandColor, setBrandColor } = useAppStore();
  const [selectedColor, setSelectedColor] = useState(brandColor);
  const [customColor,   setCustomColor]   = useState(brandColor);
  const [bookingSlug,   setBookingSlug]   = useState("alnukhba");

  function applyColor(color: string) {
    setSelectedColor(color);
    setCustomColor(color);
    setBrandColor(color);
  }

  return (
    <div className="space-y-5">
      <SectionCard title="الشعار" hint="SVG أو PNG بخلفية شفافة 512×512 على الأقل. يظهر في الفواتير والرسائل وشاشة الدخول.">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shrink-0">ن</div>
          <button className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
            <Upload className="h-4 w-4" />رفع شعار
          </button>
          <button className="text-sm text-red-400 hover:text-red-500 transition cursor-pointer">إزالة</button>
        </div>
      </SectionCard>

      <SectionCard title="اللون الرئيسي" hint="يُطّبق على الأزرار والقائمة. النظام يتحقق من وضوح النص على خلفيته.">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {COLOR_OPTIONS.map(c => (
              <button
                key={c.value}
                onClick={() => applyColor(c.value)}
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer border-2",
                  selectedColor === c.value
                    ? "text-white border-transparent"
                    : "border-slate-200 text-slate-600 hover:border-slate-300 bg-white"
                )}
                style={selectedColor === c.value ? { background: c.value } : {}}
              >
                {selectedColor !== c.value && (
                  <span className="h-3.5 w-3.5 rounded-full shrink-0" style={{ background: c.value }} />
                )}
                {c.label}
              </button>
            ))}
            <span className="text-xs text-slate-400">لون مخصص</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-7 w-7 rounded-lg border border-slate-200 shrink-0" style={{ background: customColor }} />
            <input
              type="text"
              value={customColor}
              onChange={e => { setCustomColor(e.target.value); setSelectedColor(e.target.value); }}
              onBlur={e => { if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) applyColor(e.target.value); }}
              className="w-36 rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono text-slate-700 outline-none focus:border-slate-400 transition text-left"
              dir="ltr"
              placeholder="#000000"
            />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="رابط الحجز" hint="صفحة حجز مواعيد عامة للعملاء.">
        <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden">
          <span className="bg-slate-50 px-3 py-2.5 text-sm text-slate-400 border-l border-slate-200">opticflow.sa.</span>
          <input type="text" value={bookingSlug} onChange={e => setBookingSlug(e.target.value)}
            className="flex-1 px-3 py-2.5 text-sm text-slate-700 outline-none focus:bg-indigo-50 transition text-right" />
        </div>
      </SectionCard>

      <div className="flex justify-start"><SaveButton /></div>
    </div>
  );
}
