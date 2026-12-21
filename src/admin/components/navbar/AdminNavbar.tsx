import { useCallback, useState } from "react";
import { Menu, Moon, Sun } from "lucide-react";
import { useAppStore } from "@/shared/store/useAppStore";
import { useTheme } from "@/shared/hooks/useTheme";
import { DROPDOWN_SHADOW, ICON_BUTTON, FOCUS_RING } from "@/shared/lib/ui";
import { useAdminLogout } from "@/admin/hooks/useAdminAuth";
import { useAdminBranches } from "@/admin/hooks/useBranches";
import { NavSearch } from "./NavSearch";
import { NavBranchSelector } from "./NavBranchSelector";
import { NavUserMenu } from "./NavUserMenu";

interface AdminNavbarProps {
  onMobileMenuClick: () => void;
}

export function AdminNavbar({ onMobileMenuClick }: AdminNavbarProps) {
  const adminUser = useAppStore((s) => s.adminUser);
  const { logout, loggingOut } = useAdminLogout();
  const { data: branchesData, isError } = useAdminBranches();
  const { dark, toggle: toggleTheme } = useTheme();

  const [showUser, setShowUser] = useState(false);

  // The branch selector is hidden when the user lacks permission (403) or there are no branches.
  const branches = branchesData?.data.branches ?? [];
  const canViewBranches = !isError && branches.length > 0;
  const selectedBranch = branches[0]; // TODO: read from store once branch switching is supported

  const closeUser = useCallback(() => setShowUser(false), []);
  const toggleUser = useCallback(() => setShowUser((v) => !v), []);

  return (
    <header
      dir="rtl"
      className={`relative z-30 flex h-14 w-full shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6 ${DROPDOWN_SHADOW}`}
    >
      {/* Start: menu button + search + branch */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMobileMenuClick}
          aria-label="فتح القائمة الجانبية"
          className={`flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 lg:hidden ${FOCUS_RING}`}
        >
          <Menu className="h-5 w-5" />
        </button>

        <NavSearch />

        {canViewBranches && <NavBranchSelector selectedBranch={selectedBranch} />}
      </div>

      {/* End: theme + user */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={dark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن"}
          aria-pressed={dark}
          className={ICON_BUTTON}
        >
          {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>

        <NavUserMenu
          user={adminUser}
          open={showUser}
          loggingOut={loggingOut}
          onToggle={toggleUser}
          onClose={closeUser}
          onLogout={logout}
        />
      </div>
    </header>
  );
}