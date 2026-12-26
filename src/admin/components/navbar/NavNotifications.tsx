import { Bell } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useDismiss } from "@/shared/hooks/useDismiss";
import { DROPDOWN_SHADOW, ICON_BUTTON } from "@/shared/lib/ui";

export interface NotificationItem {
  id: string | number;
  title: string;
  sub: string;
  dot: string;
}

interface Props {
  items: NotificationItem[];
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onClear: () => void;
}

export function NavNotifications({ items, open, onToggle, onClose, onClear }: Props) {
  const ref = useDismiss<HTMLDivElement>(open, onClose);
  const count = items.length;
  const badge = count > 9 ? "9+" : count;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-label={count > 0 ? `الإشعارات، ${count} غير مقروءة` : "الإشعارات"}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(ICON_BUTTON, "relative")}
      >
        <Bell className="h-4 w-4" />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold leading-none text-white">
            {badge}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="الإشعارات"
          className={cn(
            "absolute left-0 top-10 z-50 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-slate-100 bg-white",
            DROPDOWN_SHADOW
          )}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h3 className="text-sm font-bold text-slate-700">الإشعارات</h3>
            {count > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="cursor-pointer text-xs text-indigo-500 hover:text-indigo-600"
              >
                مسح الكل
              </button>
            )}
          </div>

          {count === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-slate-400">
              <Bell className="h-6 w-6" aria-hidden="true" />
              <p className="text-xs">لا توجد إشعارات جديدة</p>
            </div>
          ) : (
            <>
              <ul className="max-h-72 divide-y divide-slate-50 overflow-y-auto [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar]:w-1">
                {items.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      className="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-right transition hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                    >
                      <span
                        className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.dot)}
                        aria-hidden="true"
                      />
                      <span className="flex-1">
                        <span className="block text-xs font-semibold text-slate-700">{n.title}</span>
                        <span className="mt-0.5 block text-[11px] text-slate-400">{n.sub}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="border-t border-slate-100 px-4 py-2.5 text-center">
                <button
                  type="button"
                  className="cursor-pointer text-xs text-indigo-500 hover:text-indigo-600"
                >
                  عرض كل الإشعارات
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}