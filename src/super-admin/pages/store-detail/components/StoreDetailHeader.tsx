import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft, LogIn, Layers, Ban, Trash2, Power, MoreHorizontal, MapPin, Globe, CalendarDays, AlertTriangle, Clock,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { Subscriber } from "@/super-admin/services/subscribers.service";
import { STATUS_META, daysLabel, formatDate, formatMonthYear, suspendReasonLabel } from "@/shared/lib/format";
import { Button, Card } from "./ui";

interface Props {
  subscriber: Subscriber;
  onLogin: () => void;
  onChangePlan: () => void;
  onSuspend: () => void;
  onActivate: () => void;
  onDelete: () => void;
}

const AVATAR_TINTS = [
  "from-indigo-500 to-violet-500", "from-emerald-500 to-teal-500", "from-amber-500 to-orange-500",
  "from-sky-500 to-blue-500", "from-rose-500 to-pink-500",
];

function Chip({ icon: Icon, children }: { icon: typeof MapPin; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500">
      <Icon className="h-3.5 w-3.5 text-slate-400" />
      {children}
    </span>
  );
}

function MoreMenu({ suspended, onSuspend, onActivate, onDelete }: {
  suspended: boolean; onSuspend: () => void; onActivate: () => void; onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key  = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);

  const item = "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition";

  return (
    <div ref={ref} className="relative">
      <button
        type="button" aria-label="المزيد" aria-haspopup="menu" aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className={cn(
          "flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 active:scale-95",
          open && "bg-slate-50"
        )}
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 top-full z-30 mt-2 w-52 rounded-xl border border-slate-100 bg-white p-1.5"
          style={{ boxShadow: "rgba(53, 55, 81, 0.18) 0px 12px 32px -4px" }}
        >
          {suspended ? (
            <button role="menuitem" className={cn(item, "text-emerald-700 hover:bg-emerald-50")}
              onClick={() => { setOpen(false); onActivate(); }}>
              <Power className="h-4 w-4" /> إعادة تفعيل الحساب
            </button>
          ) : (
            <button role="menuitem" className={cn(item, "text-amber-700 hover:bg-amber-50")}
              onClick={() => { setOpen(false); onSuspend(); }}>
              <Ban className="h-4 w-4" /> إيقاف الحساب
            </button>
          )}
          <div className="my-1 h-px bg-slate-100" />
          <button role="menuitem" className={cn(item, "text-red-600 hover:bg-red-50")}
            onClick={() => { setOpen(false); onDelete(); }}>
            <Trash2 className="h-4 w-4" /> حذف المحل
          </button>
        </div>
      )}
    </div>
  );
}

function StatusBanner({ s }: { s: Subscriber }) {
  if (s.status === "suspended") {
    return (
      <Banner tone="slate" icon={Ban}>
        الحساب موقوف{s.suspended_at ? ` منذ ${formatDate(s.suspended_at)}` : ""}
        {s.suspend_reason ? ` — السبب: ${suspendReasonLabel(s.suspend_reason)}` : ""}
      </Banner>
    );
  }
  if (s.status === "overdue" && s.past_due_days) {
    return <Banner tone="red" icon={AlertTriangle}>متأخر عن السداد منذ {daysLabel(s.past_due_days)}.</Banner>;
  }
  if (s.status === "trial" && s.trial_days_remaining != null) {
    const d = Math.ceil(s.trial_days_remaining);
    if (d <= 0) return null;
    return (
      <Banner tone="sky" icon={Clock}>
        {`تنتهي التجربة بعد ${daysLabel(d)}`}{s.trial_ends_at ? ` (${formatDate(s.trial_ends_at)})` : ""}.
      </Banner>
    );
  }
  return null;
}

function Banner({ tone, icon: Icon, children }: { tone: "slate" | "red" | "sky"; icon: typeof Ban; children: React.ReactNode }) {
  const t = {
    slate: "bg-slate-50 text-slate-600 border-slate-200",
    red:   "bg-red-50 text-red-600 border-red-100",
    sky:   "bg-sky-50 text-sky-700 border-sky-100",
  }[tone];
  return (
    <div className={cn("flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium", t)}>
      <Icon className="h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function StoreDetailHeader({ subscriber: s, onLogin, onChangePlan, onSuspend, onActivate, onDelete }: Props) {
  const navigate = useNavigate();
  const st = STATUS_META[s.status] ?? STATUS_META.active;
  const initials = s.name.trim().split(/\s+/).map(w => w[0]).join("").slice(0, 2);
  const tint = AVATAR_TINTS[s.id % AVATAR_TINTS.length];

  return (
    <Card className="space-y-4 px-6 py-5">
      <nav aria-label="مسار التنقل" className="flex items-center gap-1.5 text-xs text-slate-400">
        <button onClick={() => navigate("/stores")} className="cursor-pointer transition hover:text-indigo-600">
          المحلات المشتركة
        </button>
        <ChevronLeft className="h-3 w-3" />
        <span className="font-semibold text-slate-600">{s.name}</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className={cn("flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-xl font-extrabold text-white shadow-md", tint)}>
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="truncate text-2xl font-extrabold text-slate-800">{s.name}</h1>
              <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ring-1", st.pill)}>
                <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
                {st.label}
              </span>
              {s.plan?.name_ar && (
                <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">{s.plan.name_ar}</span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Chip icon={Globe}><bdi dir="ltr" className="font-mono">{s.slug}</bdi></Chip>
              {s.city && <Chip icon={MapPin}>{s.city}</Chip>}
              <Chip icon={CalendarDays}>مشترك منذ {formatMonthYear(s.created_at)}</Chip>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="primary" icon={LogIn} onClick={onLogin}>الدخول للدعم</Button>
          <Button icon={Layers} onClick={onChangePlan}>تغيير الباقة</Button>
          <MoreMenu suspended={s.status === "suspended"} onSuspend={onSuspend} onActivate={onActivate} onDelete={onDelete} />
        </div>
      </div>

      <StatusBanner s={s} />
    </Card>
  );
}