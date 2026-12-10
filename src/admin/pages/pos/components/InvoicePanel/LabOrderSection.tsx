import { cn } from "@/shared/lib/utils";
import type { POSLab } from "@/admin/services/pos.service";
import { inputCls, labelCls, LENS_TYPES, COATINGS } from "./helpers/constants";
import { warnCls } from "./helpers/utils";

interface Props {
  madeToOrder: boolean;
  setMadeToOrder: (val: boolean) => void;
  labs: POSLab[];
  labId: number | null;
  setLabId: (id: number | null) => void;
  dueDate: string;
  setDueDate: (date: string) => void;
  depositPct: 25 | 50 | 75 | 100;
  setDepositPct: (pct: 25 | 50 | 75 | 100) => void;
  lensType: string;
  setLensType: (type: string) => void;
  coatings: string[];
  toggleCoating: (coating: string) => void;
  tint: string;
  setTint: (tint: string) => void;
  pdR: string;
  setPdR: (val: string) => void;
  pdL: string;
  setPdL: (val: string) => void;
  segR: string;
  setSegR: (val: string) => void;
  segL: string;
  setSegL: (val: string) => void;
  frameSource: "shop" | "customer";
  setFrameSource: (src: "shop" | "customer") => void;
  labNote: string;
  setLabNote: (note: string) => void;
  needsLab: boolean;
}

export function LabOrderSection({
  madeToOrder,
  setMadeToOrder,
  labs,
  labId,
  setLabId,
  dueDate,
  setDueDate,
  depositPct,
  setDepositPct,
  lensType,
  setLensType,
  coatings,
  toggleCoating,
  tint,
  setTint,
  pdR,
  setPdR,
  pdL,
  setPdL,
  segR,
  setSegR,
  segL,
  setSegL,
  frameSource,
  setFrameSource,
  labNote,
  setLabNote,
  needsLab,
}: Props) {
  return (
    <>
      <div
        className={cn(
          "rounded-lg border p-3",
          madeToOrder ? "border-indigo-300 bg-indigo-50" : "border-slate-200 bg-slate-50/60"
        )}
      >
        <label className="flex cursor-pointer items-start gap-2">
          <input
            type="checkbox"
            checked={madeToOrder}
            onChange={e => setMadeToOrder(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-indigo-600"
          />
          <span className="flex-1 text-right">
            <span className="block text-xs font-bold text-slate-700">طلب تصنيع</span>
            <span className="block text-[11px] text-slate-400">
              نظارة تُجهَّز في الورشة؛ عربون الآن والباقي عند الاستلام
            </span>
          </span>
        </label>
      </div>

      {madeToOrder && (
        <div className="space-y-3 rounded-lg border border-dashed border-indigo-300 p-3">
          {/* Lab Selection */}
          <div>
            <span className={labelCls}>
              المعمل <span className="text-red-500">*</span>
            </span>
            <select
              value={labId ?? ""}
              onChange={e => setLabId(e.target.value ? Number(e.target.value) : null)}
              className={cn(inputCls, warnCls(needsLab && !labId))}
            >
              <option value="">اختر المعمل...</option>
              {labs.map(lab => (
                <option key={lab.id} value={lab.id}>
                  {lab.name_ar || lab.name}
                </option>
              ))}
            </select>
          </div>

          {/* Due Date */}
          <div>
            <span className={labelCls}>
              تاريخ التسليم <span className="text-red-500">*</span>
            </span>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
              className={cn(inputCls, warnCls(needsLab && !dueDate))}
            />
          </div>

          {/* Deposit Percentage */}
          <div>
            <span className={labelCls}>
              نسبة العربون <span className="text-red-500">*</span>
            </span>
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
              {([25, 50, 75, 100] as const).map(pct => (
                <button
                  key={pct}
                  onClick={() => setDepositPct(pct)}
                  className={cn(
                    "rounded-md py-1.5 text-xs font-bold cursor-pointer",
                    depositPct === pct ? "bg-white text-indigo-700" : "text-slate-500"
                  )}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className={labelCls}>نوع العدسة</span>
            <select value={lensType} onChange={e => setLensType(e.target.value)} className={inputCls}>
              {LENS_TYPES.map(t => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <span className={labelCls}>الطلاءات والإضافات</span>
            <div className="flex flex-wrap justify-start gap-1.5">
              {COATINGS.map(c => (
                <button
                  key={c}
                  onClick={() => toggleCoating(c)}
                  className={cn(
                    "rounded-md border px-2 py-1 text-[11px] cursor-pointer",
                    coatings.includes(c)
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold"
                      : "border-slate-200 text-slate-500"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className={labelCls}>اللون (اختياري)</span>
            <input
              value={tint}
              onChange={e => setTint(e.target.value)}
              placeholder="مثال: رمادي 50%"
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className={labelCls}>PD يمين (مم)</span>
              <input
                type="number"
                dir="ltr"
                value={pdR}
                onChange={e => setPdR(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <span className={labelCls}>PD يسار (مم)</span>
              <input
                type="number"
                dir="ltr"
                value={pdL}
                onChange={e => setPdL(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <span className={labelCls}>ارتفاع التركيب يمين</span>
              <input
                type="number"
                dir="ltr"
                value={segR}
                onChange={e => setSegR(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <span className={labelCls}>ارتفاع التركيب يسار</span>
              <input
                type="number"
                dir="ltr"
                value={segL}
                onChange={e => setSegL(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <span className={labelCls}>الإطار</span>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              {([
                { k: "shop" as const, l: "من المحل" },
                { k: "customer" as const, l: "إطار العميل" },
              ]).map(o => (
                <button
                  key={o.k}
                  onClick={() => setFrameSource(o.k)}
                  className={cn(
                    "rounded-md py-1.5 text-xs font-bold cursor-pointer",
                    frameSource === o.k ? "bg-white text-indigo-700" : "text-slate-500"
                  )}
                >
                  {o.l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className={labelCls}>ملاحظات للورشة</span>
            <textarea
              rows={3}
              value={labNote}
              onChange={e => setLabNote(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      )}
    </>
  );
}
