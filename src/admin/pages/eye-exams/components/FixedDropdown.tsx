import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export interface DropOption { value: string; label: string; }

interface Props {
  value:     string;
  onChange:  (v: string) => void;
  options:   DropOption[];
  placeholder?: string;
}

export function FixedDropdown({ value, onChange, options, placeholder }: Props) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const [pos,  setPos]  = useState({ top: 0, right: 0, width: 0 });

  function openMenu() {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - r.bottom;
      const menuH = options.length * 36 + 8;
      const showAbove = spaceBelow < menuH && r.top > menuH;
      setPos({
        top:   showAbove ? r.top - menuH - 4 : r.bottom + 4,
        right: window.innerWidth - r.right,
        width: Math.max(r.width, 180),
      });
    }
    setOpen(v => !v);
  }

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (btnRef.current && !btnRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const label = options.find(o => o.value === value)?.label ?? placeholder ?? value;

  return (
    <>
      <button
        ref={btnRef}
        onClick={openMenu}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-600 hover:border-indigo-300 hover:bg-white transition cursor-pointer"
      >
        <span>{label}</span>
        <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div
          className="fixed z-[9999] rounded-xl border border-slate-100 bg-white py-1"
          style={{
            top: pos.top, right: pos.right, minWidth: pos.width,
            boxShadow: "rgba(53,55,81,0.14) 0px 8px 32px 0px",
          }}
          onMouseDown={e => e.stopPropagation()}
        >
          {options.map(o => (
            <button key={o.value}
              onClick={() => { onChange(o.value); setOpen(false); }}
              className={cn(
                "flex w-full items-center justify-between px-4 py-2 text-sm transition cursor-pointer text-right",
                value === o.value
                  ? "bg-indigo-50 text-indigo-600 font-semibold"
                  : "text-slate-700 hover:bg-slate-50"
              )}
            >
              {value === o.value && <span className="text-indigo-500 text-xs">✓</span>}
              <span className="flex-1 text-right">{o.label}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
