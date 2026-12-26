import { NavLink } from "react-router-dom";
import { ChevronLeft, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { FOCUS_RING } from "@/shared/lib/ui";
import { SIDEBAR_TONES, type SidebarTone } from "./sidebarTones";

interface Props {
  label: string;
  path: string;
  icon: LucideIcon;
  tone?: SidebarTone;
  badge?: number;
  onNavigate?: () => void;
}

export function SidebarNavItem({ label, path, icon: Icon, tone = "indigo", badge, onNavigate }: Props) {
  const t = SIDEBAR_TONES[tone];

  return (
    <NavLink
      to={path}
      end={path === "/journal" || path === "/inventory"}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center gap-3 rounded-2xl px-2 py-1.5 text-sm transition-all duration-150",
          FOCUS_RING,
          isActive
            ? "bg-gradient-to-l from-violet-600 to-indigo-600 font-bold text-white shadow-lg shadow-indigo-300/50"
            : "font-semibold text-slate-700 hover:bg-slate-50"
        )
      }
    >
      {({ isActive }) => (
        <>
          {/* Icon tile */}
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-150",
              isActive ? "bg-white/20 text-white" : t.tile
            )}
          >
            <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
          </span>

          <span className="flex-1 truncate">{label}</span>

          {badge !== undefined && badge > 0 && (
            <span
              className={cn(
                "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold leading-none",
                isActive ? "bg-white text-indigo-600" : "bg-red-500 text-white"
              )}
            >
              {badge > 99 ? "99+" : badge}
            </span>
          )}

          {isActive && (
            <ChevronLeft className="me-1 h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
          )}
        </>
      )}
    </NavLink>
  );
}
