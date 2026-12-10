import { NavLink } from "react-router-dom";
import { cn } from "@/shared/lib/utils";
import { sidebarGroups } from "./sidebarData";

// ─── Header ───────────────────────────────────────────────────────────────────

function SidebarHeader() {
  return (
    <div className="px-5 pt-6 pb-2">
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-sm font-bold text-white shadow-md">
            OF
          </div>
          <span className="absolute -bottom-0.5 -left-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400" />
        </div>
        {/* Info */}
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-800">OpticFlow</span>
          <span className="text-[11px] text-slate-400">
            إدارة المنصة · Super Admin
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
}

function NavItem({ label, path, icon: Icon, badge }: NavItemProps) {
  return (
    <NavLink
      to={path}
      end={path === "/"}
      className={({ isActive }) =>
        cn(
          "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150",
          isActive
            ? "bg-indigo-50 text-indigo-600 font-semibold"
            : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
        )
      }
    >
      {({ isActive }) => (
        <>
          {/* Icon */}
          <Icon className={cn("h-[1.1rem] w-[1.1rem] shrink-0",
            isActive ? "text-indigo-500" : "text-slate-400 group-hover:text-slate-500"
          )} />

          {/* Label */}
          <span className="flex-1">{label}</span>

          {/* Badge */}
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

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function Sidebar() {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col bg-white border-l border-slate-200"
      style={{ boxShadow: "4px 0 16px rgba(0,0,0,0.08)" }}
    >

      <SidebarHeader />

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5
        [&::-webkit-scrollbar]:w-1
        [&::-webkit-scrollbar-thumb]:rounded-full
        [&::-webkit-scrollbar-thumb]:bg-slate-200">

        {sidebarGroups.map((group, index) => (
          <div key={group.title}>
            {/* Divider بين الأقسام */}
            {index !== 0 && <div className="mb-4 h-px bg-slate-200" />}
            {/* Group label */}
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.path}>
                  <NavItem {...item} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-slate-100">
        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span>OpticFlow</span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span>v1.0.0</span>
        </div>
      </div>

    </aside>
  );
}
