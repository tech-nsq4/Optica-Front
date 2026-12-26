import { useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { FOCUS_RING } from "@/shared/lib/ui";
import { usePermissions } from "@/admin/hooks/usePermissions";
import { adminSidebarGroups } from "./adminSidebarData";
import { SidebarNavItem } from "./SidebarNavItem";
import { SIDEBAR_TONES } from "./sidebarTones";
import { useAppStore } from "@/shared/store/useAppStore";

interface Props {
  onNavigate?: () => void;
}

function isPathActive(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function SidebarNav({ onNavigate }: Props) {
  const permissions = usePermissions();
  const adminUser = useAppStore((state) => state.adminUser);
  const branchSession = useAppStore((state) => state.branchSession);
  const { pathname } = useLocation();

  // Manual open/close choices made by the user. Anything not in here uses the default.
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  const hasWildcard = permissions.includes("*");
  const hasAllBranches = adminUser?.role?.is_owner === true || branchSession?.all_branches === true || branchSession?.is_system_admin === true;

  // Keep only the items the user is allowed to see, and drop empty groups
  const groups = adminSidebarGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          (hasWildcard || ((!item.permission || permissions.includes(item.permission)) &&
            (!item.permissions || item.permissions.every((permission) => permissions.includes(permission)))))
          && (!item.requiresAllBranches || hasAllBranches)
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <nav
      aria-label="القائمة الرئيسية"
      className="sidebar-scroll flex-1 space-y-1 overflow-y-auto px-3 py-2"
    >
      {groups.map((group, index) => {
        const hasActive = group.items.some((item) => isPathActive(pathname, item.path));
        // Default: the group holding the current page is open, plus the first group
        const open = overrides[group.title] ?? (hasActive || index === 0);
        const panelId = `sidebar-group-${index}`;
        const GroupIcon = group.icon;

        return (
          <div key={group.title} className="rounded-2xl">
            <button
              type="button"
              onClick={() => setOverrides((prev) => ({ ...prev, [group.title]: !open }))}
              aria-expanded={open}
              aria-controls={panelId}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700",
                FOCUS_RING
              )}
            >
              <GroupIcon
                className={cn("h-3.5 w-3.5 shrink-0", SIDEBAR_TONES[group.tone].groupIcon)}
                aria-hidden="true"
              />
              <span className="flex-1 text-start text-xs font-bold">{group.title}</span>

              {/* Shows where you are when the active group is collapsed */}
              {!open && hasActive && (
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
              )}

              <span className="rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold leading-4 text-slate-400">
                {group.items.length}
              </span>

              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 text-slate-300 transition-transform duration-200",
                  !open && "-rotate-90 rtl:rotate-90"
                )}
                aria-hidden="true"
              />
            </button>

            <div
              id={panelId}
              className={cn(
                "grid transition-[grid-template-rows,visibility] duration-200 ease-out",
                open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
              )}
            >
              <ul className="min-h-0 space-y-0.5 overflow-hidden">
                {group.items.map((item) => (
                  <li key={item.path}>
                    <SidebarNavItem {...item} tone={group.tone} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
