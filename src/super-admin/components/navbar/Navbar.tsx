import { useState } from "react";
import { Search, Bell, Moon, Sun, User, Settings, LogOut, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "@/shared/store/useAppStore";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const notifications = [
  { title: "تذكرة دعم جديدة",         sub: "عيون المليح · منذ 5 دقائق",   dot: "bg-red-400" },
  { title: "محل جديد انضم",            sub: "نظارات الأفق · منذ 20 دقيقة", dot: "bg-indigo-400" },
  { title: "فاتورة مرفوضة من زاتكا",   sub: "بصريات النور · منذ ساعة",     dot: "bg-orange-400" },
  { title: "رصيد الرسائل منخفض",       sub: "تبقى 1,840 رسالة",            dot: "bg-yellow-400" },
  { title: "تجديد اشتراك ناجح",        sub: "نظارات الصفوة · أمس",         dot: "bg-emerald-400" },
  { title: "تقرير الأداء الشهري جاهز", sub: "نوفمبر 2026",                 dot: "bg-sky-400" },
  { title: "طلب ترقية باقة",           sub: "بصريات الأفق · منذ يومين",    dot: "bg-violet-400" },
];

export function Navbar() {
  const navigate   = useNavigate();
  const user       = useAppStore((s) => s.user);
  const clearAuth  = useAppStore((s) => s.clearAuth);

  const [dark, setDark] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const [notifCount, setNotifCount] = useState(7);

  function closeAll() { setShowNotif(false); setShowUser(false); }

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
      {/* Search — يمين */}
      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 w-64 focus-within:border-indigo-300 focus-within:bg-white transition">
        <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
        <input type="text" placeholder="بحث..."
          className="flex-1 bg-transparent text-sm text-slate-600 placeholder:text-slate-400 outline-none" />
      </div>

      {/* الأيقونات — شمال */}
      <div className="flex items-center gap-1 flex-row-reverse">

        {/* Avatar */}
        <div className="relative">
          <button onClick={() => { setShowUser(v => !v); setShowNotif(false); }}
            className="flex items-center gap-1.5 rounded-full px-1 py-1 hover:bg-slate-100 transition cursor-pointer">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100">
              <span className="text-xs font-bold text-indigo-600">{initials}</span>
            </div>
            <ChevronDown className="h-3 w-3 text-slate-400" />
          </button>
          {showUser && (
            <div className="absolute left-0 top-11 w-56 rounded-xl border border-slate-100 bg-white z-50"
              style={{ boxShadow: SHADOW }}>
              <div className="px-4 py-3 border-b border-slate-100 text-right">
                <p className="text-sm font-bold text-slate-800">{user?.name ?? "Super Admin"}</p>
                <p className="text-xs text-slate-400 mt-0.5">{user?.email ?? ""}</p>
              </div>
              <ul className="py-1.5">
                {[{ icon: User, label: "الملف الشخصي" }, { icon: Settings, label: "الإعدادات" }].map((item, i) => (
                  <li key={i}>
                    <button className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition cursor-pointer">
                      <item.icon className="h-4 w-4 text-slate-400" />
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="border-t border-slate-100 py-1.5">
                <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition cursor-pointer">
                  <LogOut className="h-4 w-4" />
                  تسجيل الخروج
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bell */}
        <div className="relative">
          <button onClick={() => { setShowNotif(v => !v); setShowUser(false); }}
            className="relative flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer">
            <Bell className="h-4 w-4" />
            {notifCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
                {notifCount}
              </span>
            )}
          </button>
          {showNotif && (
            <div className="absolute left-0 top-10 w-80 rounded-xl border border-slate-100 bg-white z-50"
              style={{ boxShadow: SHADOW }}>
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <h3 className="text-sm font-bold text-slate-700">الإشعارات</h3>
                <button onClick={() => { setNotifCount(0); setShowNotif(false); }}
                  className="text-xs text-indigo-500 hover:text-indigo-600 cursor-pointer">
                  مسح الكل
                </button>
              </div>
              <ul className="max-h-72 overflow-y-auto divide-y divide-slate-50
                [&::-webkit-scrollbar]:w-1
                [&::-webkit-scrollbar-thumb]:rounded-full
                [&::-webkit-scrollbar-thumb]:bg-slate-200">
                {notifications.map((n, i) => (
                  <li key={i} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer transition">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.dot}`} />
                    <div className="flex-1 text-right">
                      <p className="text-xs font-semibold text-slate-700">{n.title}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{n.sub}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-slate-100 px-4 py-2.5 text-center">
                <button className="text-xs text-indigo-500 hover:text-indigo-600 cursor-pointer">
                  عرض كل الإشعارات
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Dark mode */}
        <button onClick={() => setDark(v => !v)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer">
          {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      {(showNotif || showUser) && (
        <div className="fixed inset-0 z-40" onClick={closeAll} />
      )}
    </header>
  );
}
