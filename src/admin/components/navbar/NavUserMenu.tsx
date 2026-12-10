import { Link } from "react-router-dom";
import { ChevronDown, User, Settings, LogOut } from "lucide-react";
import type { SubscriberUser } from "@/admin/services/auth.service";
import { LogoutOverlay } from "./LogoutOverlay";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const MENU_ITEMS = [
  { icon: User,     label: "الملف الشخصي", to: "/admin/profile"  },
  { icon: Settings, label: "الإعدادات",    to: "/admin/settings" },
];

interface Props {
  user:       SubscriberUser | null;
  open:       boolean;
  loggingOut: boolean;
  onToggle:   () => void;
  onLogout:   () => void;
  onClose:    () => void;
}

export function NavUserMenu({ user, open, loggingOut, onToggle, onLogout, onClose }: Props) {
  return (
    <>
      <LogoutOverlay visible={loggingOut} />

      <div className="relative">
        {/* Trigger */}
        <button
          onClick={onToggle}
          className="flex items-center gap-1.5 rounded-full px-1 py-1 hover:bg-slate-100 transition cursor-pointer"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100">
            <span className="text-xs font-bold text-indigo-600">
              {user?.name?.slice(0, 2) ?? "؟"}
            </span>
          </div>
          <ChevronDown className="h-3 w-3 text-slate-400" />
        </button>

        {open && (
          <div
            className="absolute left-0 top-11 w-56 rounded-xl border border-slate-100 bg-white z-50"
            style={{ boxShadow: SHADOW }}
          >
            {/* User info */}
            <div className="px-4 py-3 border-b border-slate-100 text-right">
              <p className="text-sm font-bold text-slate-800">{user?.name ?? "—"}</p>
              <p className="text-xs text-slate-400 mt-0.5">{user?.email ?? user?.phone ?? "—"}</p>
              <span className="inline-flex mt-1.5 items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                {user?.title ?? "مستخدم"}
              </span>
            </div>

            {/* Nav links */}
            <ul className="py-1.5">
              {MENU_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={onClose}
                    className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition"
                  >
                    <item.icon className="h-4 w-4 text-slate-400" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Logout */}
            <div className="border-t border-slate-100 py-1.5">
              <button
                onClick={onLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition cursor-pointer disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                تسجيل الخروج
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
