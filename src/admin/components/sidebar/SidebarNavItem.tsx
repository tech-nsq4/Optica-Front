import { NavLink } from "react-router-dom";
import { cn } from "@/shared/lib/utils";
import type { LucideIcon } from "lucide-react";

interface Props {
  label:       string;
  path:        string;
  icon:        LucideIcon;
  badge?:      number;
  onNavigate?: () => void;
}

export function SidebarNavItem({ label, path, icon: Icon, badge, onNavigate }: Props) {
  return (
    <NavLink
      to={path}
      end
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150",
          isActive
            ? "bg-indigo-50 text-indigo-600 font-semibold"
            : "text-slate-500 hover:bg-slate-100 hover:text-slate-700",
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={cn(
            "h-[1.1rem] w-[1.1rem] shrink-0",
            isActive ? "text-indigo-500" : "text-slate-400 group-hover:text-slate-500",
          )} />

          <span className="flex-1 truncate">{label}</span>

          {badge !== undefined && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-100 px-1.5 text-[10px] font-bold text-red-500">
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}
