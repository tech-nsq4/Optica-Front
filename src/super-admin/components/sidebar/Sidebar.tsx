import { NavLink } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { sidebarGroups } from "./sidebarData";

// ─── Group themes ─────────────────────────────────────────────────────────────

const GROUP_THEMES = [
  { dot: "bg-indigo-400",  icon: "bg-indigo-50 text-indigo-500",   hover: "group-hover:bg-indigo-100 group-hover:text-indigo-600" },
  { dot: "bg-violet-400",  icon: "bg-violet-50 text-violet-500",   hover: "group-hover:bg-violet-100 group-hover:text-violet-600" },
  { dot: "bg-sky-400",     icon: "bg-sky-50 text-sky-500",         hover: "group-hover:bg-sky-100 group-hover:text-sky-600" },
  { dot: "bg-emerald-400", icon: "bg-emerald-50 text-emerald-500", hover: "group-hover:bg-emerald-100 group-hover:text-emerald-600" },
];

type Theme = (typeof GROUP_THEMES)[number];

// ─── Header ───────────────────────────────────────────────────────────────────

function SidebarHeader() {
  return (
    <div className="p-4 pb-2">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 shadow-xl shadow-indigo-300/40">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
            backgroundSize: "14px 14px",
          }}
        />
        <div className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />

        <div className="relative flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-base font-extrabold text-indigo-600 shadow-lg">
              OF
            </div>
            <span className="absolute -bottom-1 -left-1 h-3.5 w-3.5 rounded-full border-2 border-indigo-600 bg-emerald-400" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-bold text-white">OpticFlow</p>
            <p className="mt-0.5 truncate text-[11px] text-indigo-100">إدارة المنصة</p>
          </div>
        </div>

        <div className="relative mt-3.5 flex items-center justify-between rounded-xl bg-white/15 px-3 py-2 ring-1 ring-white/20 backdrop-blur">
          <span className="text-[11px] font-semibold text-white">Super Admin</span>
          <span className="flex items-center gap-1.5 text-[10px] font-medium text-indigo-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            متصل
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Nav Item ─────────────────────────────────────────────────────────────────

interface NavItemProps {
  label: string;
  path: string;
  icon: React.ElementType;
  badge?: number;
  theme: Theme;
}

function NavItem({ label, path, icon: Icon, badge, theme }: NavItemProps) {
  return (
    <NavLink
      to={path}
      end={path === "/"}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition-all duration-200",
          isActive
            ? "bg-gradient-to-l from-indigo-600 to-violet-600 font-semibold text-white shadow-lg shadow-indigo-300/50"
            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200",
              isActive
                ? "bg-white/20 text-white"
                : cn(theme.icon, theme.hover, "group-hover:scale-105")
            )}
          >
            <Icon className="h-[1.05rem] w-[1.05rem]" />
          </span>

          <span className="flex-1 truncate">{label}</span>

          {badge !== undefined && (
            <span
              className={cn(
                "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
                isActive ? "bg-white text-indigo-600" : "bg-red-500 text-white shadow-sm shadow-red-200"
              )}
            >
              {badge}
            </span>
          )}

          {badge === undefined && (
            <ChevronLeft
              className={cn(
                "h-3.5 w-3.5 transition-all duration-200",
                isActive
                  ? "text-white/70"
                  : "text-slate-300 opacity-0 group-hover:-translate-x-0.5 group-hover:opacity-100"
              )}
            />
          )}
        </>
      )}
    </NavLink>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function Sidebar() {
  return (
    <aside
      className="relative flex h-screen w-64 shrink-0 flex-col overflow-hidden border-l border-slate-200/80 bg-white"
      style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}
    >
      {/* Soft ambient tint */}
      <div className="pointer-events-none absolute -top-24 right-0 h-56 w-56 rounded-full bg-indigo-100/60 blur-3xl" />

      <div className="relative flex h-full flex-col">
        <SidebarHeader />

        <nav
          className="flex-1 space-y-5 overflow-y-auto px-3 pb-4 pt-3
          [&::-webkit-scrollbar]:w-0"
          style={{ scrollbarWidth: "none" }}
        >
          {sidebarGroups.map((group, gi) => {
            const theme = GROUP_THEMES[gi % GROUP_THEMES.length];
            return (
              <div key={group.title}>
                <div className="mb-2 flex items-center gap-2 px-2.5">
                  <span className={cn("h-1.5 w-1.5 rounded-full", theme.dot)} />
                  <p className="text-[11px] font-bold tracking-wide text-slate-400">
                    {group.title}
                  </p>
                  <span className="h-px flex-1 bg-gradient-to-l from-slate-100 to-transparent" />
                </div>
                <ul className="space-y-1">
                  {group.items.map((item) => (
                    <li key={item.path}>
                      <NavItem {...item} theme={theme} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}