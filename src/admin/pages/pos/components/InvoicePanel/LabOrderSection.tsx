import { cn } from "@/shared/lib/utils";
import { todayBusinessDateKey } from "@/shared/utils/date";
import type { Lab, DepositPct, FrameSource } from "@/admin/services/pos.service";
import type { LensOption } from "@/admin/services/lensOptions.service";
import { inputCls, labelCls } from "./helpers/constants";
import { warnCls } from "./helpers/utils";

interface Props {
  madeToOrder: boolean;
  setMadeToOrder: (val: boolean) => void;
  labs: Lab[];
  labId: number | null;
  setLabId: (id: number | null) => void;
  dueDate: string;
  setDueDate: (date: string) => void;
  depositPct: DepositPct;
  setDepositPct: (pct: DepositPct) => void;
  /** القوائم الديناميكية من GET /lens-options?active_only=1 */
  lensTypes: LensOption[];
  lensTypeId: number | null;
  setLensTypeId: (id: number | null) => void;
  coatings: LensOption[];
  coatingIds: number[];
  toggleCoatingId: (id: number) => void;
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
  frameSource: FrameSource;
  setFrameSource: (src: FrameSource) => void;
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
  lensTypes,
  lensTypeId,
  setLensTypeId,
  coatings,
  coatingIds,
  toggleCoatingId,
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
            <span className="block text-xs font-bold text-slate-700">
              طلب تصنيع {needsLab && !madeToOrder && <span className="text-amber-600">— مطلوب لوجود عدسة طبية</span>}
            </span>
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
              min={todayBusinessDateKey()}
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

          {/* نوع العدسة — قائمة ديناميكية لكل محل */}
          <div>
            <span className={labelCls}>نوع العدسة</span>
            <select
              value={lensTypeId ?? ""}
              onChange={e => setLensTypeId(e.target.value ? Number(e.target.value) : null)}
              className={inputCls}
            >
              <option value="">اختر نوع العدسة...</option>
              {lensTypes.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* الطلاءات والإضافات — اختيار متعدد من القائمة الديناميكية */}
          <div>
            <span className={labelCls}>الطلاءات والإضافات</span>
            {coatings.length === 0 ? (
              <p className="text-[11px] text-slate-400">لا توجد طلاءات متاحة لهذا المحل.</p>
            ) : (
              <div className="flex flex-wrap justify-start gap-1.5">
                {coatings.map(c => (
                  <button
                    key={c.id}
                    onClick={() => toggleCoatingId(c.id)}
                    className={cn(
                      "rounded-md border px-2 py-1 text-[11px] cursor-pointer",
                      coatingIds.includes(c.id)
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold"
                        : "border-slate-200 text-slate-500"
                    )}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <span className={labelCls}>اللون (اختياري)</span>
            <input
              value={tint}
              maxLength={60}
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
                step="0.5"
                min={10}
                max={50}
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
                step="0.5"
                min={10}
                max={50}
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
                step="0.5"
                min={5}
                max={50}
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
                step="0.5"
                min={5}
                max={50}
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
                { k: "store" as const, l: "من المحل" },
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
              maxLength={500}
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
