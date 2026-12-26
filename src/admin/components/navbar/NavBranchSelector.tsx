import { useState, useRef, useEffect } from "react";
import { MapPin, ChevronDown, Check, Loader2 } from "lucide-react";
import { useAppStore } from "@/shared/store/useAppStore";
import { useSelectBranch } from "@/admin/hooks/useAdminAuth";
import { cn } from "@/shared/lib/utils";

export function NavBranchSelector() {
  const branchSession     = useAppStore((s) => s.branchSession);
  const selectedBranchId  = useAppStore((s) => s.selectedBranchId);
  const setSelectedBranch = useAppStore((s) => s.setSelectedBranch);
  const { selectBranch, isPending } = useSelectBranch();

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  if (!branchSession) return null;

  const { all_branches, is_system_admin, working_branch, branches } = branchSession;

  // ── مالك / كل الفروع / مدير نظام → فلتر اختياري ──────────────────────────
  if (all_branches || is_system_admin) {
    const selectedName = branches.find((b) => b.id === selectedBranchId)?.name;
    const label = selectedName ?? "كل الفروع";

    return (
      <div ref={ref} className="relative hidden sm:block">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex max-w-[18rem] items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 transition hover:border-indigo-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
        >
          <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" aria-hidden="true" />
          <span className="truncate text-sm font-medium text-indigo-700">{label}</span>
          <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-indigo-400 transition-transform", open && "rotate-180")} />
        </button>

        {open && (
          <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-slate-200 bg-white py-1 shadow-xl">
            <button
              type="button"
              className={cn(
                "flex w-full items-center gap-3 px-4 py-2.5 text-sm text-right transition hover:bg-slate-50 cursor-pointer",
                selectedBranchId === null && "font-semibold text-indigo-600"
              )}
              onClick={() => { setSelectedBranch(null); setOpen(false); }}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                {selectedBranchId === null && <Check className="h-3.5 w-3.5 text-indigo-600" />}
              </span>
              كل الفروع
            </button>

            {branches.map((b) => (
              <button
                key={b.id}
                type="button"
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-2.5 text-sm text-right transition hover:bg-slate-50 cursor-pointer",
                  selectedBranchId === b.id && "font-semibold text-indigo-600"
                )}
                onClick={() => { setSelectedBranch(b.id); setOpen(false); }}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  {selectedBranchId === b.id && <Check className="h-3.5 w-3.5 text-indigo-600" />}
                </span>
                {b.name}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── موظف بأكتر من فرع → dropdown يغيّر فرع اليوم ──────────────────────────
  if (branches.length > 1) {
    const label = working_branch?.name ?? "الفرع";

    return (
      <div ref={ref} className="relative hidden sm:block">
        <button
          type="button"
          disabled={isPending}
          onClick={() => setOpen((v) => !v)}
          className="flex max-w-[18rem] items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 transition hover:border-indigo-300 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          {isPending
            ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-indigo-500" />
            : <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" aria-hidden="true" />
          }
          <span className="truncate text-sm font-medium text-indigo-700">{label}</span>
          <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-indigo-400 transition-transform", open && "rotate-180")} />
        </button>

        {open && (
          <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-slate-200 bg-white py-1 shadow-xl">
            {branches.map((b) => (
              <button
                key={b.id}
                type="button"
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-2.5 text-sm text-right transition hover:bg-slate-50 cursor-pointer",
                  working_branch?.id === b.id && "font-semibold text-indigo-600"
                )}
                onClick={() => {
                  setOpen(false);
                  selectBranch(b.id);
                }}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  {working_branch?.id === b.id && <Check className="h-3.5 w-3.5 text-indigo-600" />}
                </span>
                {b.name}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── فرع واحد → اسم بس بدون dropdown ───────────────────────────────────────
  const label = working_branch?.name ?? branches[0]?.name ?? "الفرع";
  return (
    <div className="hidden sm:block">
      <div className="flex max-w-[16rem] items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" aria-hidden="true" />
        <span className="truncate text-sm font-medium text-indigo-700">{label}</span>
      </div>
    </div>
  );
}
