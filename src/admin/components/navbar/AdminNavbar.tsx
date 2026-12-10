import { useState } from "react";
import { Menu, Moon, Sun } from "lucide-react";
import { useAppStore } from "@/shared/store/useAppStore";
import { useAdminLogout } from "@/admin/hooks/useAdminAuth";
import { useAdminBranches } from "@/admin/hooks/useBranches";
import { NavSearch } from "./NavSearch";
import { NavBranchSelector } from "./NavBranchSelector";
import { NavNotifications } from "./NavNotifications";
import { NavUserMenu } from "./NavUserMenu";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface AdminNavbarProps {
  onMobileMenuClick: () => void;
}

export function AdminNavbar({ onMobileMenuClick }: AdminNavbarProps) {
  const adminUser = useAppStore((s) => s.adminUser);
  const { logout, loggingOut } = useAdminLogout();
  const { data: branchesData, error } = useAdminBranches();
  
  // Hide branch selector if user doesn't have permission (403 error)
  const branches = branchesData?.data.branches ?? [];
  const canViewBranches = !error && branches.length > 0;

  const [dark, setDark] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const [notifCount, setNotifCount] = useState(6);
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);

  const selectedBranch =
    branches.find((b) => b.id === selectedBranchId) ?? branches[0];

  function closeAll() {
    setShowNotif(false);
    setShowUser(false);
  }

  return (
    <header
      dir="rtl"
      className="relative flex h-14 w-full items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6 z-30 shrink-0"
      style={{ boxShadow: SHADOW }}
    >
      {/* ── Right: menu button + search + branch ── */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuClick}
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 transition lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <NavSearch />

        {canViewBranches && (
          <NavBranchSelector selectedBranch={selectedBranch} />
        )}
      </div>

      {/* ── Left: dark mode + notifications + user ── */}
      <div className="flex items-center gap-1 flex-row-reverse">
        <NavUserMenu
          user={adminUser}
          open={showUser}
          loggingOut={loggingOut}
          onToggle={() => {
            setShowUser((v) => !v);
            setShowNotif(false);
          }}
          onLogout={logout}
          onClose={closeAll}
        />

        <NavNotifications
          count={notifCount}
          open={showNotif}
          onToggle={() => {
            setShowNotif((v) => !v);
            setShowUser(false);
          }}
          onClear={() => {
            setNotifCount(0);
            setShowNotif(false);
          }}
        />

        <button
          onClick={() => setDark((v) => !v)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
        >
          {dark ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Backdrop to close dropdowns */}
      {(showNotif || showUser) && (
        <div className="fixed inset-0 z-40" onClick={closeAll} />
      )}
    </header>
  );
}
