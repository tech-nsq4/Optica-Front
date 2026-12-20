import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  KeyRound,
  Clock,
  CalendarDays,
  BadgeCheck,
  Mail,
  User,
} from "lucide-react";
import { useAppStore } from "@/shared/store/useAppStore";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

function formatDate(dateStr?: string) {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ProfilePage() {
  const user = useAppStore((s) => s.user);

  const initials = user?.name
    ? user.name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase()
    : "SA";

  const active    = !!user?.is_active;
  const twoFactor = !!user?.two_factor_enabled;

  return (
    <div className="space-y-5 p-5" dir="rtl">

      {/* Identity */}
      <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-white p-6" style={{ boxShadow: SHADOW }}>
        <div className="relative shrink-0">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-lg shadow-indigo-200">
            <span className="text-2xl font-bold text-white">{initials}</span>
          </div>
          <span className={`absolute -bottom-1 -left-1 h-4 w-4 rounded-full border-[3px] border-white ${active ? "bg-emerald-400" : "bg-slate-300"}`} />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-bold text-slate-800">{user?.name ?? "Platform Admin"}</h1>
          <p className="mt-0.5 truncate text-sm text-slate-400">{user?.email ?? ""}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
              <ShieldCheck className="h-3.5 w-3.5" />
              {user?.role_label ?? user?.role ?? "Super Admin"}
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
              {active ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
              {active ? "نشط" : "غير نشط"}
            </span>
          </div>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <InfoCard icon={User}         color="indigo"                         label="الاسم"              value={user?.name ?? "-"} />
        <InfoCard icon={Mail}         color="violet"                         label="البريد الإلكتروني"  value={user?.email ?? "-"} />
        <InfoCard icon={BadgeCheck}   color="indigo"                         label="الدور"              value={user?.role_label ?? user?.role ?? "-"} />
        <InfoCard icon={KeyRound}     color={twoFactor ? "emerald" : "slate"} label="التحقق بخطوتين"     value={twoFactor ? "مفعّل" : "غير مفعّل"} valueBadge={twoFactor ? "emerald" : "slate"} />
        <InfoCard icon={Clock}        color="violet"                         label="آخر تسجيل دخول"     value={formatDate(user?.last_login_at)} />
        <InfoCard icon={CalendarDays} color="indigo"                         label="تاريخ الإنشاء"      value={formatDate(user?.created_at)} />
      </div>

      {/* Permissions */}
      {user?.permissions && user.permissions.length > 0 && (
        <div className="rounded-2xl bg-white p-6" style={{ boxShadow: SHADOW }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="h-5 w-1 rounded-full bg-indigo-500" />
            <h3 className="font-bold text-slate-700">الصلاحيات</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {user.permissions.map((perm: string) => (
              <span key={perm} dir="ltr" className="rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-medium text-indigo-600">
                {perm}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

type Color = "indigo" | "violet" | "emerald" | "slate";

const colorMap: Record<Color, { bg: string; icon: string; badge: string }> = {
  indigo:  { bg: "bg-indigo-50",  icon: "text-indigo-500",  badge: "bg-indigo-50 border-indigo-100 text-indigo-600"   },
  violet:  { bg: "bg-violet-50",  icon: "text-violet-500",  badge: "bg-violet-50 border-violet-100 text-violet-600"   },
  emerald: { bg: "bg-emerald-50", icon: "text-emerald-500", badge: "bg-emerald-50 border-emerald-100 text-emerald-600" },
  slate:   { bg: "bg-slate-100",  icon: "text-slate-400",   badge: "bg-slate-50 border-slate-200 text-slate-500"      },
};

function InfoCard({
  icon: Icon, color, label, value, valueBadge,
}: {
  icon: React.ElementType;
  color: Color;
  label: string;
  value: string;
  valueBadge?: Color;
}) {
  const c = colorMap[color];
  return (
    <div className="rounded-2xl bg-white p-5 flex items-start gap-4" style={{ boxShadow: SHADOW }}>
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${c.bg}`}>
        <Icon className={`h-5 w-5 ${c.icon}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-slate-400 mb-1">{label}</p>
        {valueBadge ? (
          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${colorMap[valueBadge].badge}`}>
            {value}
          </span>
        ) : (
          <p className="text-sm font-semibold text-slate-800 truncate">{value}</p>
        )}
      </div>
    </div>
  );
}