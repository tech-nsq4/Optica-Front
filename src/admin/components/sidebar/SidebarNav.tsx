import { adminSidebarGroups } from "./adminSidebarData";
import { SidebarNavItem }     from "./SidebarNavItem";
import { usePermissions }     from "@/admin/hooks/usePermissions";

interface Props {
  onNavigate?: () => void;
}

export function SidebarNav({ onNavigate }: Props) {
  const permissions = usePermissions();

  // Check if user has wildcard permission
  const hasWildcard = permissions.includes('*');

  // Filter sidebar items based on user permissions
  const filteredGroups = adminSidebarGroups.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      // If wildcard, show everything
      if (hasWildcard) return true;
      
      // If no permission required, show the item
      if (!item.permission) return true;
      
      // Check if user has the required permission
      return permissions.includes(item.permission);
    }),
  })).filter((group) => group.items.length > 0); // Remove empty groups

  return (
    <nav
      className="flex-1 overflow-y-auto px-3 py-4 space-y-5
        [&::-webkit-scrollbar]:w-1
        [&::-webkit-scrollbar-thumb]:rounded-full
        [&::-webkit-scrollbar-thumb]:bg-slate-200"
    >
      {filteredGroups.map((group, index) => (
        <div key={group.title}>
          {index !== 0 && <div className="mb-4 h-px bg-slate-200" />}

          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            {group.title}
          </p>

          <ul className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.path}>
                <SidebarNavItem {...item} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
