import { X } from "lucide-react";
import { FOCUS_RING } from "@/shared/lib/ui";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarNav } from "./SidebarNav";

interface Props {
  onMobileClose?: () => void;
}

export function AdminSidebar({ onMobileClose }: Props) {
  return (
    <div dir="rtl" className="relative flex h-full flex-col">
      {onMobileClose && (
        <button
          type="button"
          onClick={onMobileClose}
          aria-label="إغلاق القائمة"
          className={`absolute end-3 top-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 ${FOCUS_RING}`}
        >
          <X className="h-4 w-4" />
        </button>
      )}

      <SidebarHeader />

      <div className="mx-4 h-px shrink-0 bg-slate-100" role="separator" />

      <SidebarNav onNavigate={onMobileClose} />

      {/* Footer */}
      <div className="shrink-0 border-t border-slate-100 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-black text-white">
            O
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-xs font-bold text-slate-700">
              Optic<span className="text-indigo-600">Flow</span>
            </p>
            <p dir="ltr" className="text-start text-[10px] text-slate-400">
              Admin v1.0.0
            </p>
          </div>
          <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            متصل
          </span>
        </div>
      </div>
    </div>
  );
}