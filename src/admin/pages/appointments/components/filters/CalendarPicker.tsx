import { useState, useEffect, useRef, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { parseLocalISO, todayLocalISO } from "../../utils/dates";
import { SCROLL } from "../ui/styles";

const MONTH_NAMES = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر",
];
const DAY_HEADERS = ["أحد","اثن","ثلا","أرب","خمس","جمع","سبت"];

function getDaysInMonth(year: number, month: number) {
  const first = new Date(year, month, 1).getDay();
  const total = new Date(year, month + 1, 0).getDate();
  return { first, total };
}

function toISO(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
}

interface Props {
  selected: string;
  hasAppts: (date: string) => boolean;
  onChange: (date: string) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
}

export function CalendarPicker({ selected, hasAppts, onChange, onClose, anchorRef }: Props) {
  const initDate = parseLocalISO(selected);
  const [viewYear,  setViewYear]  = useState(initDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initDate.getMonth());
  const [mode,      setMode]      = useState<"days" | "months" | "years">("days");

  const popupRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number } | null>(null);

  const place = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const w = popupRef.current?.offsetWidth ?? 288;
    const h = popupRef.current?.offsetHeight ?? 380;
    const margin = 8;

    let left = r.right - w;
    if (left < margin) left = r.left;
    left = Math.min(Math.max(left, margin), window.innerWidth - w - margin);

    const spaceBelow = window.innerHeight - r.bottom - margin;
    const down = spaceBelow >= h || spaceBelow >= r.top - margin;
    setPos(down
      ? { left, top: r.bottom + 8 }
      : { left, bottom: window.innerHeight - r.top + 8 });
  }, [anchorRef]);

  useLayoutEffect(() => { place(); }, [place, mode, viewMonth, viewYear]);

  useEffect(() => {
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [place]);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (
        popupRef.current && !popupRef.current.contains(e.target as Node) &&
        anchorRef.current && !anchorRef.current.contains(e.target as Node)
      ) onClose();
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") onClose(); }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, anchorRef]);

  const { first, total } = getDaysInMonth(viewYear, viewMonth);
  const today = todayLocalISO();
  const todayYear = parseLocalISO(today).getFullYear();

  const yearStart = viewYear - 10;
  const years = Array.from({ length: 20 }, (_, i) => yearStart + i);

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  }

  const navBtn = "flex h-7 w-7 items-center justify-center rounded-lg hover:bg-slate-100 transition cursor-pointer text-slate-500";

  return createPortal(
    <div
      ref={popupRef}
      className="fixed z-[70] w-72 rounded-2xl bg-white shadow-2xl border border-slate-100 p-4"
      style={{
        boxShadow: "rgba(53,55,81,0.18) 0px 12px 40px 0px",
        left: pos?.left ?? 0,
        top: pos?.top,
        bottom: pos?.bottom,
        visibility: pos ? "visible" : "hidden",
      }}
      dir="rtl"
    >
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} aria-label="الشهر السابق"
          className={cn(navBtn, mode !== "days" && "opacity-0 pointer-events-none")}>
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setMode(m => m === "months" ? "days" : "months")}
            className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            {MONTH_NAMES[viewMonth]}
            <ChevronDown className={cn("h-3.5 w-3.5 text-slate-400 transition-transform", mode === "months" && "rotate-180")} />
          </button>
          <button
            onClick={() => setMode(m => m === "years" ? "days" : "years")}
            className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            {viewYear}
            <ChevronDown className={cn("h-3.5 w-3.5 text-slate-400 transition-transform", mode === "years" && "rotate-180")} />
          </button>
        </div>

        <button onClick={nextMonth} aria-label="الشهر التالي"
          className={cn(navBtn, mode !== "days" && "opacity-0 pointer-events-none")}>
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {mode === "days" && (
        <>
          <div className="grid grid-cols-7 mb-1">
            {DAY_HEADERS.map(h => (
              <div key={h} className="text-center text-[10px] font-semibold text-slate-400 py-1">{h}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-0.5">
            {Array.from({ length: first }).map((_, i) => <div key={`e${i}`} />)}

            {Array.from({ length: total }, (_, i) => {
              const day = i + 1;
              const iso = toISO(viewYear, viewMonth, day);
              const isSel = iso === selected;
              const isToday = iso === today;
              const hasDot = hasAppts(iso);
              return (
                <button key={day}
                  onClick={() => { onChange(iso); onClose(); }}
                  className={cn(
                    "relative flex flex-col items-center justify-center h-9 w-full rounded-xl text-sm font-semibold transition cursor-pointer",
                    isSel ? "bg-indigo-600 text-white shadow-sm"
                    : isToday ? "bg-indigo-50 text-indigo-600"
                    : "hover:bg-slate-100 text-slate-700"
                  )}
                >
                  {day}
                  {hasDot && (
                    <span className={cn(
                      "absolute bottom-1 h-1 w-1 rounded-full",
                      isSel ? "bg-white/60" : "bg-indigo-400"
                    )} />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}

      {mode === "months" && (
        <div className="grid grid-cols-3 gap-1.5">
          {MONTH_NAMES.map((name, i) => (
            <button key={name}
              onClick={() => { setViewMonth(i); setMode("days"); }}
              className={cn(
                "rounded-xl py-2 text-xs font-semibold transition cursor-pointer",
                viewMonth === i ? "bg-indigo-600 text-white" : "hover:bg-slate-100 text-slate-700"
              )}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {mode === "years" && (
        <>
          <div className="flex items-center justify-between mb-2">
            <button onClick={() => setViewYear(y => y - 20)} className={navBtn}>
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="text-xs text-slate-400 font-medium">{yearStart} – {yearStart + 19}</span>
            <button onClick={() => setViewYear(y => y + 20)} className={navBtn}>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
          <div className={cn("grid grid-cols-4 gap-1.5 max-h-52 overflow-y-auto", SCROLL)}>
            {years.map(y => (
              <button key={y}
                onClick={() => { setViewYear(y); setMode("months"); }}
                className={cn(
                  "rounded-xl py-2 text-xs font-semibold transition cursor-pointer",
                  viewYear === y ? "bg-indigo-600 text-white" : "hover:bg-slate-100 text-slate-700",
                  y === todayYear && viewYear !== y && "ring-1 ring-indigo-300"
                )}
              >
                {y}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="mt-3 pt-3 border-t border-slate-100 flex justify-center">
        <button
          onClick={() => { onChange(today); onClose(); }}
          className="text-xs font-semibold text-indigo-500 hover:text-indigo-700 transition cursor-pointer"
        >
          اليوم
        </button>
      </div>
    </div>,
    document.body
  );
}
