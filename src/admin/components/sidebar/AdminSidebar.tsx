import { X } from "lucide-react";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarNav }    from "./SidebarNav";

interface Props {
  onMobileClose?: () => void;
}

export function AdminSidebar({ onMobileClose }: Props) {
  return (
    <div className="flex h-full flex-col">

      {onMobileClose && (
        <button
          onClick={onMobileClose}
          className="absolute top-4 left-4 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition z-10"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      <SidebarHeader />

      <SidebarNav onNavigate={onMobileClose} />

      {/* Footer */}
      <div className="px-5 py-3 border-t border-slate-100 shrink-0">
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span>OpticFlow</span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span>Admin v1.0.0</span>
        </div>
      </div>

    </div>
  );
}
