import { useState } from "react";
import { Search, Moon, Sun, User, Settings, LogOut, ChevronDown, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "@/shared/store/useAppStore";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";
const SHADOW_MENU = "rgba(53, 55, 81, 0.14) 0px 16px 48px -8px";

const menuItems = [
  { icon: User,     label: "الملف الشخصي", hint: "بياناتك وصورتك",          path: "/profile"  },
  { icon: Settings, label: "الإعدادات",    hint: "تخصيص الحساب والنظام",    path: "/settings" },
];

export function Navbar() {
  const navigate   = useNavigate();
  const user       = useAppStore((s) => s.user);
  const clearAuth  = useAppStore((s) => s.clearAuth);

  const [dark, setDark] = useState(false);
  const [showUser, setShowUser] = useState(false);

  function closeAll() { setShowUser(false); }

  function handleLogout() {
    clearAuth();
    navigate("/login");
  }

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "SA";

  return (
    <header
      dir="rtl"
      className="relative flex h-14 w-full items-center justify-between border-b border-slate-200 bg-white px-6 z-30"
      style={{ boxShadow: SHADOW }}
    >
      {/* Search */}
      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 w-64 focus-within:border-indigo-300 focus-within:bg-white transition">
        <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
        <input type="text" placeholder="بحث..."
          className="flex-1 bg-transparent text-sm text-slate-600 placeholder:text-slate-400 outline-none" />
      </div>

      <div className="flex items-center gap-1 flex-row-reverse">

        {/* Avatar */}
        <div className="relative">
          <button
            onClick={() => setShowUser((v) => !v)}
            className={`flex items-center gap-1.5 rounded-full p-1 transition cursor-pointer
              ${showUser ? "bg-slate-100" : "hover:bg-slate-100"}`}
          >
            <div className="relative">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100">
                <span className="text-xs font-bold text-indigo-600">{initials}</span>
              </div>
              <span className="absolute bottom-0 left-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400" />
            </div>
            <ChevronDown
              className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${showUser ? "rotate-180" : ""}`}
            />
          </button>

          <div
            className={`absolute left-0 top-12 w-72 origin-top-left overflow-hidden rounded-2xl border border-slate-100 bg-white z-50
              transition-all duration-200 ease-out
              ${showUser ? "opacity-100 scale-100 translate-y-0" : "pointer-events-none opacity-0 scale-95 -translate-y-1"}`}
            style={{ boxShadow: SHADOW_MENU }}
          >
            {/* User info */}
            <div className="flex items-center gap-3.5 bg-gradient-to-b from-indigo-50/80 to-white px-5 py-5">
              <div className="relative shrink-0">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500 shadow-md shadow-indigo-200">
                  <span className="text-base font-bold text-white">{initials}</span>
                </div>
                <span className="absolute bottom-0 left-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-400" />
              </div>
              <div className="min-w-0 flex-1 text-right">
                <p className="truncate text-[15px] font-bold text-slate-800">{user?.name ?? "Platform Admin"}</p>
                <p className="truncate text-xs text-slate-400 mt-0.5">{user?.email ?? ""}</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-600">
                  <ShieldCheck className="h-3 w-3" />
                  Super Admin
                </span>
              </div>
            </div>

            {/* Items */}
            <ul className="border-t border-slate-100 p-2">
              {menuItems.map((item, i) => (
                <li key={i}>
                  <button
                    onClick={() => { closeAll(); navigate(item.path); }}
                    className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-right transition cursor-pointer hover:bg-slate-50"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 transition group-hover:bg-indigo-100">
                      <item.icon className="h-4 w-4 text-slate-500 transition group-hover:text-indigo-600" />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-700 group-hover:text-slate-900">{item.label}</p>
                      <p className="text-[11px] text-slate-400">{item.hint}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>

            {/* Logout */}
            <div className="border-t border-slate-100 p-2">
              <button
                onClick={handleLogout}
                className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-right transition cursor-pointer hover:bg-red-50"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 transition group-hover:bg-red-100">
                  <LogOut className="h-4 w-4 text-red-500" />
                </span>
                <span className="flex-1 text-sm font-semibold text-red-500">تسجيل الخروج</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dark mode */}
        <button onClick={() => setDark((v) => !v)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer">
          {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      {showUser && (
        <div className="fixed inset-0 z-40" onClick={closeAll} />
      )}
    </header>
  );
}