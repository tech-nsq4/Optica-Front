import { useState, useEffect, useRef } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SCROLL } from "./styles";

export interface DropdownOption { value: string; label: string }

interface Props {
  value:        string;
  onChange:     (v: string) => void;
  options:      DropdownOption[];
  placeholder?: string;
  disabled?:    boolean;
}

const ITEM_H = 40;

function scrollParent(el: HTMLElement | null): HTMLElement | null {
  let p = el?.parentElement ?? null;
  while (p) {
    const oy = getComputedStyle(p).overflowY;
    if (oy === "auto" || oy === "scroll") return p;
    p = p.parentElement;
  }
  return null;
}

// ─── Dropdown ─────────────────────────────────────────────────────────────────

export function Dropdown({ value, onChange, options, placeholder = "اختر", disabled }: Props) {
  const [open, setOpen] = useState(false);
  const [hi,   setHi]   = useState(-1);
  const [up,   setUp]   = useState(false);
  const [maxH, setMaxH] = useState(260);

  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef  = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = options.find(o => o.value === value);

  function openList() {
    if (disabled) return;
    const b  = btnRef.current?.getBoundingClientRect();
    const sp = scrollParent(wrapRef.current)?.getBoundingClientRect();
    const topLimit    = sp ? sp.top    : 0;
    const bottomLimit = sp ? sp.bottom : window.innerHeight;
    const wantH = Math.min(options.length * ITEM_H + 8, 260);

    if (b) {
      const below = Math.min(bottomLimit, window.innerHeight) - b.bottom - 12;
      const above = b.top - Math.max(topLimit, 0) - 12;
      const goUp  = below < Math.min(wantH, 180) && above > below;
      setUp(goUp);
      setMaxH(Math.max(96, Math.min(wantH, goUp ? above : below)));
    }
    setHi(Math.max(0, options.findIndex(o => o.value === value)));
    setOpen(true);
  }
  function closeList() { setOpen(false); }

  function scrollToIndex(i: number, center: boolean) {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>(`[data-i="${i}"]`);
    if (!list || !item) return;
    if (center) {
      list.scrollTop = item.offsetTop - list.clientHeight / 2 + item.clientHeight / 2;
    } else if (item.offsetTop < list.scrollTop) {
      list.scrollTop = item.offsetTop - 4;
    } else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight + 4;
    }
  }

  useEffect(() => {
    if (open) scrollToIndex(Math.max(0, options.findIndex(o => o.value === value)), true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) closeList();
    };
    document.addEventListener("mousedown",  onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown",  onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  function pick(i: number) {
    const o = options[i];
    if (!o) return;
    onChange(o.value);
    closeList();
    btnRef.current?.focus();
  }

  function move(n: number) {
    setHi(n);
    scrollToIndex(n, false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); openList(); }
      return;
    }
    switch (e.key) {
      case "Escape":    e.preventDefault(); e.stopPropagation(); closeList(); break;
      case "ArrowDown": e.preventDefault(); move(Math.min(options.length - 1, hi + 1)); break;
      case "ArrowUp":   e.preventDefault(); move(Math.max(0, hi - 1)); break;
      case "Home":      e.preventDefault(); move(0); break;
      case "End":       e.preventDefault(); move(options.length - 1); break;
      case "Enter":
      case " ":         e.preventDefault(); pick(hi); break;
      case "Tab":       closeList(); break;
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={btnRef} type="button" disabled={disabled}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={onKeyDown}
        aria-haspopup="listbox" aria-expanded={open}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition cursor-pointer",
          open ? "border-indigo-400 ring-2 ring-indigo-100" : "border-slate-200 hover:border-slate-300",
          "focus-visible:border-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-100",
          "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        )}
      >
        <span className={cn("truncate", selected ? "text-slate-700" : "text-slate-400")}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div
          ref={listRef} role="listbox" dir="rtl"
          style={{ maxHeight: maxH }}
          className={cn(
            "absolute inset-x-0 z-30 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10",
            up ? "bottom-full mb-1.5" : "top-full mt-1.5",
            SCROLL
          )}
        >
          {options.length === 0 ? (
            <p className="py-3 text-center text-sm text-slate-400">لا توجد خيارات</p>
          ) : options.map((o, i) => {
            const isSel = o.value === value;
            return (
              <button
                key={o.value} type="button" role="option" aria-selected={isSel} data-i={i}
                onMouseEnter={() => setHi(i)}
                onClick={() => pick(i)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-right text-sm transition cursor-pointer",
                  isSel ? "font-semibold text-indigo-700" : "text-slate-700",
                  i === hi ? (isSel ? "bg-indigo-100" : "bg-slate-100") : isSel ? "bg-indigo-50" : ""
                )}
              >
                <span className="truncate">{o.label}</span>
                {isSel && <Check className="h-4 w-4 shrink-0 text-indigo-600" strokeWidth={2.5} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
