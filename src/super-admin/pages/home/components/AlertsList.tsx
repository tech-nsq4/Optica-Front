import { cn } from "@/shared/lib/utils";
import { ArrowLeft, CheckCircle } from "lucide-react";

interface AttentionItem {
  type?: string;
  title?: string;
  sub?: string;
  slug?: string;
  trial_ends_at?: string;
}

interface Props {
  attention: AttentionItem[];
}

const DAY_MS = 86_400_000;
// يلقط الجملة الإنجليزية القديمة القادمة من الـ backend، بما فيها الأرقام العشرية والسالبة
const TRIAL_RE = /trial\s+ending\s+in\s+(-?\d+(?:\.\d+)?)\s*days?/i;
const LATE_ORDERS_RE = /late\s+orders?\s+(\d+)/i;

function arDays(n: number) {
  if (n === 1) return "يوم واحد";
  if (n === 2) return "يومين";
  if (n >= 3 && n <= 10) return `${n} أيام`;
  return `${n} يومًا`;
}

/** days > 0: متبقي، days < 0: انتهت بالفعل */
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
  slug?: string;
}

function normalize(item: AttentionItem): ViewItem {
  let title = item.title ?? "";
  let sub = item.sub ?? "";
  let days: number | null = null;

  console.log("🔍 Original item:", item); // للتشخيص

  // 1) تعريب "Trial ending in X days"
  const trialMatch = TRIAL_RE.exec(title);
  if (trialMatch) {
    days = parseFloat(trialMatch[1]);
    title = title.replace(TRIAL_RE, "").replace(/[\s:：\-–]+$/, "").trim();
    console.log("✅ Matched trial:", { days, title });
    return {
      title: title || "فترة التجربة",
      sub: trialText(days),
      badge: days < 0 ? "منتهية" : "تجربة",
      tone: days < 0 ? "danger" : "warn",
      slug: item.slug,
    };
  }

  // 2) تعريب "late orders X"
  const lateMatch = LATE_ORDERS_RE.exec(title);
  if (lateMatch) {
    const count = parseInt(lateMatch[1], 10);
    console.log("✅ Matched late orders:", count);
    return {
      title: "طلبات متأخرة",
      sub: `${count} ${count === 1 ? "طلب" : count === 2 ? "طلبان" : "طلبات"} متأخرة`,
      badge: "متأخر",
      tone: "danger",
      slug: item.slug,
    };
  }

  // 3) المصدر الأدق: تاريخ نهاية التجربة نفسه
  if (item.trial_ends_at) {
    const t = new Date(item.trial_ends_at).getTime();
    if (!Number.isNaN(t)) {
      days = (t - Date.now()) / DAY_MS;
      console.log("✅ Using trial_ends_at:", { days, date: item.trial_ends_at });
      return {
        title: title || "فترة التجربة",
        sub: trialText(days),
        badge: days < 0 ? "منتهية" : "تجربة",
        tone: days < 0 ? "danger" : "warn",
        slug: item.slug,
      };
    }
  }

  console.log("❌ No match for item");
  return { title, sub, badge: item.type, tone: "danger", slug: item.slug };
}

const TONE_CLS: Record<Tone, string> = {
  danger: "bg-red-50 text-red-500",
  warn: "bg-amber-50 text-amber-600",
};

export function AlertsList({ attention }: Props) {
  const items = attention.map(normalize);

  return (
    <div className="card p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-sm font-bold text-slate-800">يحتاج تدخلك</h2>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center py-8">
          <CheckCircle className="h-8 w-8 text-emerald-400" />
          <p className="text-sm font-semibold text-slate-600">كل شيء على ما يرام</p>
          <p className="text-xs text-slate-400">لا توجد تنبيهات تحتاج تدخلك الآن</p>
        </div>
      ) : (
        <ul className="flex-1 divide-y divide-slate-100">
          {items.map((a, i) => (
            <li
              key={a.slug ?? i}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-slate-50",
                a.slug ? "cursor-pointer" : "cursor-default"
              )}
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-slate-400 transition" />
              <div className="flex-1 text-right">
                <p className="text-sm font-semibold text-slate-700">{a.title}</p>
                {a.sub && <p className="text-xs text-slate-400 mt-0.5">{a.sub}</p>}
              </div>
              {a.badge && (
                <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold", TONE_CLS[a.tone])}>
                  {a.badge}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}