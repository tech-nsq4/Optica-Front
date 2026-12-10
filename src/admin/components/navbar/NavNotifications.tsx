import { Bell } from "lucide-react";
import { cn } from "@/shared/lib/utils";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const MOCK_NOTIFICATIONS = [
  {
    title: "موعد جديد تم حجزه",
    sub: "أحمد الغامدي · بعد 30 دقيقة",
    dot: "bg-indigo-400",
  },
  {
    title: "طلب معمل جاهز للاستلام",
    sub: "فحص رقم #1042 · منذ 15 دقيقة",
    dot: "bg-emerald-400",
  },
  {
    title: "مخزون العدسات منخفض",
    sub: "عدسات Essilor · تبقى 5 قطع",
    dot: "bg-amber-400",
  },
  {
    title: "دفعة تأمين واردة",
    sub: "شركة المتحدة · 1,250 ر.س",
    dot: "bg-indigo-400",
  },
  {
    title: "فاتورة مرفوضة من زاتكا",
    sub: "فاتورة #2088 · منذ ساعة",
    dot: "bg-red-400",
  },
  {
    title: "موظف جديد تم إضافته",
    sub: "سارة القحطاني · مبيعات",
    dot: "bg-violet-400",
  },
];

interface Props {
  count: number;
  open: boolean;
  onToggle: () => void;
  onClear: () => void;
}

export function NavNotifications({ count, open, onToggle, onClear }: Props) {
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="relative flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
            {count}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute left-0 top-10 w-80 rounded-xl border border-slate-100 bg-white z-50"
          style={{ boxShadow: SHADOW }}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h3 className="text-sm font-bold text-slate-700">الإشعارات</h3>
            <button
              onClick={onClear}
              className="text-xs text-indigo-500 hover:text-indigo-600 cursor-pointer"
            >
              مسح الكل
            </button>
          </div>

          <ul className="max-h-72 overflow-y-auto divide-y divide-slate-50 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-200">
            {MOCK_NOTIFICATIONS.map((n, i) => (
              <li
                key={i}
                className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer transition"
              >
                <span
                  className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.dot)}
                />
                <div className="flex-1 text-right">
                  <p className="text-xs font-semibold text-slate-700">
                    {n.title}
                  </p>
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
  );
}
