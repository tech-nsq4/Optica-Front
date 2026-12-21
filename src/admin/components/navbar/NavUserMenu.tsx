import { useEffect, useRef, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, User, Settings, LogOut, ShieldCheck } from "lucide-react";
import type { SubscriberUser } from "@/admin/services/auth.service";
import { cn } from "@/shared/lib/utils";
import { cleanText } from "@/shared/lib/text";
import { useDismiss } from "@/shared/hooks/useDismiss";
import { FOCUS_RING } from "@/shared/lib/ui";
import { LogoutOverlay } from "./LogoutOverlay";

const MENU_ITEMS = [
  { icon: User, label: "الملف الشخصي", sub: "بياناتك وصورتك", to: "/profile" },
  { icon: Settings, label: "الإعدادات", sub: "تخصيص الحساب والنظام", to: "/settings" },
] as const;

function getInitials(name: string) {
  if (!name) return "؟";

  const parts = name.split(/\s+/).filter(Boolean);
  const first = Array.from(parts[0] ?? "")[0] ?? "";
  const second = Array.from(parts[1] ?? "")[0] ?? "";

  return (
    parts.length > 1 ? first + second : Array.from(name).slice(0, 2).join("")
  ).toUpperCase();
}

function Avatar({ name, size }: { name: string; size: "sm" | "lg" }) {
  const isLg = size === "lg";
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full font-bold",
        isLg
          ? "h-14 w-14 bg-indigo-500 text-lg text-white shadow-md shadow-indigo-200"
          : "h-8 w-8 bg-indigo-100 text-xs text-indigo-600"
      )}
    >
      {getInitials(name)}
      {/* Online dot */}
      <span
        className={cn(
          "absolute bottom-0 left-0 rounded-full bg-emerald-500 ring-2 ring-white",
          isLg ? "h-3.5 w-3.5" : "h-2.5 w-2.5"
        )}
        aria-hidden="true"
      />
    </span>
  );
}

interface Props {
  user: SubscriberUser | null;
  open: boolean;
  loggingOut: boolean;
  onToggle: () => void;
  onLogout: () => void;
  onClose: () => void;
}

export function NavUserMenu({ user, open, loggingOut, onToggle, onLogout, onClose }: Props) {
  const ref = useDismiss<HTMLDivElement>(open, onClose);
  const menuRef = useRef<HTMLDivElement>(null);

  const name = cleanText(user?.name);
  const contact = cleanText(user?.email ?? user?.phone);
  const title = cleanText(user?.title) || "مستخدم";

  // Move focus into the menu when it opens so arrow keys work
  useEffect(() => {
    if (open) menuRef.current?.focus();
  }, [open]);

  function onMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();

    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? []
    );
    if (!items.length) return;

    const current = items.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "ArrowDown"
        ? (current + 1) % items.length
        : current <= 0
          ? items.length - 1
          : current - 1;
    items[next].focus();
  }

  return (
    <>
      <LogoutOverlay visible={loggingOut} />

      <div ref={ref} className="relative">
        {/* Trigger */}
        <button
          type="button"
          onClick={onToggle}
          aria-label="قائمة المستخدم"
          aria-haspopup="menu"
          aria-expanded={open}
          className={cn(
            "flex cursor-pointer items-center gap-1.5 rounded-full bg-indigo-50/60 py-1 ps-2 pe-1 transition hover:bg-indigo-50",
            open && "bg-indigo-50",
            FOCUS_RING
          )}
        >
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 text-slate-400 transition-transform duration-200",
              open && "rotate-180"
            )}
            aria-hidden="true"
          />
          <Avatar name={name} size="sm" />
        </button>

        {/* Dropdown */}
        {open && (
          <div
            ref={menuRef}
            role="menu"
            tabIndex={-1}
            onKeyDown={onMenuKeyDown}
            className="animate-dropdown absolute left-0 top-12 z-50 w-72 origin-top-left overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-[0_16px_40px_-12px_rgba(53,55,81,0.22)] outline-none"
          >
            {/* Header */}
            <div className="flex items-center gap-3 bg-gradient-to-b from-indigo-50/80 to-white px-4 py-4">
              <Avatar name={name} size="lg" />

              <div className="min-w-0 flex-1 text-right">
                <p className="truncate text-sm font-bold text-slate-800">{name || "—"}</p>
                {contact && (
                  <p dir="ltr" className="truncate text-right text-xs text-slate-400">
                    {contact}
                  </p>
                )}
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600">
                  {title}
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="h-px bg-slate-100" role="separator" />

            {/* Links */}
            <ul className="space-y-0.5 p-2">
              {MENU_ITEMS.map(({ icon: Icon, label, sub, to }) => (
                <li key={to} role="none">
                  <Link
                    to={to}
                    role="menuitem"
                    onClick={onClose}
                    className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition group-hover:bg-indigo-100 group-hover:text-indigo-600">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 text-right">
                      <span className="block text-sm font-semibold text-slate-700">{label}</span>
                      <span className="block truncate text-[11px] text-slate-400">{sub}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="h-px bg-slate-100" role="separator" />

            {/* Logout */}
            <div className="p-2">
              <button
                type="button"
                role="menuitem"
                onClick={onLogout}
                disabled={loggingOut}
                className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500 transition group-hover:bg-red-100">
                  <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span className="flex-1 text-right text-sm font-semibold text-red-600">
                  تسجيل الخروج
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}