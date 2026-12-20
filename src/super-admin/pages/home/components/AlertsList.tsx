import { cn } from "@/shared/lib/utils";
import { ChevronLeft, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import type { AttentionItem } from "@/super-admin/services/dashboard.service";

interface Props {
  attention: AttentionItem[];
}

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";
const DAY_MS = 86_400_000;

// Catches legacy English strings coming from the backend, including decimals and negatives
const TRIAL_RE = /trial\s+ending\s+in\s+(-?\d+(?:\.\d+)?)\s*days?/i;
const LATE_ORDERS_RE = /late\s+orders?\s+(\d+)/i;

function arDays(n: number) {
  if (n === 1) return "يوم واحد";
  if (n === 2) return "يومين";
  if (n >= 3 && n <= 10) return `${n} أيام`;
  return `${n} يومًا`;
}

// days >= 0: remaining, days < 0: already ended
function trialText(days: number) {
  if (days >= 0) {
    const n = Math.ceil(days);
    return n === 0 ? "تنتهي التجربة اليوم" : `تنتهي التجربة خلال ${arDays(n)}`;
  }
  const n = Math.floor(Math.abs(days));
  return n === 0 ? "انتهت التجربة اليوم" : `انتهت التجربة منذ ${arDays(n)}`;
}

type Tone = "danger" | "warn";

interface ViewItem {
  title: string;
  sub: string;
  badge?: string;
  tone: Tone;
  kind: "trial" | "late" | "other";
  slug?: string;
}

function normalize(item: AttentionItem): ViewItem {
  let title = item.title ?? "";
  const sub = item.sub ?? "";

  const trialMatch = TRIAL_RE.exec(title);
  if (trialMatch) {
    const days = parseFloat(trialMatch[1]);
    title = title.replace(TRIAL_RE, "").replace(/[\s:：\-–]+$/, "").trim();
    return {
      title: title || "فترة التجربة",
      sub: trialText(days),
      badge: days < 0 ? "منتهية" : "تجربة",
      tone: days < 0 ? "danger" : "warn",
      kind: "trial",
      slug: item.slug,
    };
  }

  const lateMatch = LATE_ORDERS_RE.exec(title);
  if (lateMatch) {
    const count = parseInt(lateMatch[1], 10);
    return {
      title: "طلبات متأخرة",
      sub: `${count} ${count === 1 ? "طلب" : count === 2 ? "طلبان" : "طلبات"} متأخرة`,
      badge: "متأخر",
      tone: "danger",
      kind: "late",
      slug: item.slug,
    };
  }

  if (item.trial_ends_at) {
    const t = new Date(item.trial_ends_at).getTime();
    if (!Number.isNaN(t)) {
      const days = (t - Date.now()) / DAY_MS;
      return {
        title: title || "فترة التجربة",
        sub: trialText(days),
        badge: days < 0 ? "منتهية" : "تجربة",
        tone: days < 0 ? "danger" : "warn",
        kind: "trial",
        slug: item.slug,
      };
    }
  }

  return { title, sub, badge: item.type, tone: "danger", kind: "other", slug: item.slug };
}

const TONE_BADGE: Record<Tone, string> = {
  danger: "bg-red-50 text-red-500 ring-red-100",
  warn: "bg-amber-50 text-amber-600 ring-amber-100",
};

const TONE_TILE: Record<Tone, string> = {
  danger: "bg-red-50 text-red-500",
  warn: "bg-amber-50 text-amber-500",
};

export function AlertsList({ attention }: Props) {
  const items = attention.map(normalize);

  return (
    <div
      dir="rtl"
      className="flex h-full flex-col rounded-2xl bg-white p-5 ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        {/* Right: title */}
        <h2 className="text-sm font-bold text-slate-800">يحتاج تدخلك</h2>

        {/* Left: counter */}
        {items.length > 0 && (
          <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-500 ring-1 ring-red-100">
            {items.length}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/50">
            <CheckCircle2 className="h-7 w-7 text-emerald-500" />
          </span>
          <p className="text-sm font-bold text-slate-700">كل شيء على ما يرام</p>
          <p className="text-xs text-slate-400">لا توجد تنبيهات تحتاج تدخلك الآن</p>
        </div>
      ) : (
        <ul className="flex-1 space-y-2">
          {items.map((a, i) => {
            const Icon = a.kind === "trial" ? Clock : AlertTriangle;
            return (
              <li
                key={a.slug ?? i}
                className={cn(
                  "group flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-3 transition hover:border-indigo-100 hover:bg-indigo-50/30",
                  a.slug ? "cursor-pointer" : "cursor-default"
                )}
              >
                {/* Right: icon tile */}
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", TONE_TILE[a.tone])}>
                  <Icon className="h-[18px] w-[18px]" />
                </span>

                {/* Middle: text */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-700">{a.title}</p>
                  {a.sub && <p className="mt-0.5 truncate text-xs text-slate-400">{a.sub}</p>}
                </div>

                {/* Left: badge + arrow */}
                {a.badge && (
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1",
                      TONE_BADGE[a.tone]
                    )}
                  >
                    {a.badge}
                  </span>
                )}
                <ChevronLeft className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:-translate-x-0.5 group-hover:text-indigo-400" />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}