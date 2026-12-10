import { useEffect, useId, useRef, useState } from "react";
import { X, ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useAddCredit, useSubscriberUsage, useSubscriber, useChangePlan } from "@/super-admin/hooks/useSubscribers";
import { usePlans } from "@/super-admin/hooks/usePlans";

const SHADOW = "0 4px 24px rgba(0,0,0,0.08)";

// ─── Modal Base ───────────────────────────────────────────────────────────────

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;

    const getFocusable = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        ) ?? []
      ).filter(el => !el.hasAttribute("disabled"));

    const focusable = getFocusable();
    (focusable.find(el => el.tagName !== "BUTTON") ?? focusable[0])?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const items = getFocusable();
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md rounded-2xl bg-white"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 id={titleId} className="text-base font-bold text-slate-800">
            {title}
          </h3>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ─── Add Credit Modal ─────────────────────────────────────────────────────────

type AdjustmentKind = "credit" | "discount";

export type CreditPayload = {
  kind: AdjustmentKind;
  amount: number;
  reason: string;
};

function AddCreditModal({
  subscriberId,
  onClose,
  onSubmit,
}: {
  subscriberId: number;
  onClose: () => void;
  onSubmit?: (payload: CreditPayload) => void;
}) {
  const uid       = useId();
  const addCredit = useAddCredit();

  const [kind,   setKind]   = useState<AdjustmentKind>("credit");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [error,  setError]  = useState<string | null>(null);

  const handleSubmit = () => {
    const raw   = amount.replace(",", ".");
    const value = Number(raw);
    if (!raw.trim() || !Number.isFinite(value) || value <= 0) {
      setError("أدخل مبلغاً صحيحاً أكبر من صفر");
      return;
    }
    if (!reason.trim()) {
      setError("اكتب سبب التعديل");
      return;
    }
    // Convert SAR to halalas (×100) for the API, negative for discount
    const apiAmount = Math.round(value * 100) * (kind === "discount" ? -1 : 1);
    addCredit.mutate(
      { id: subscriberId, amount: apiAmount, reason: reason.trim() },
      {
        onSuccess: () => {
          onSubmit?.({ kind, amount: value, reason: reason.trim() });
          onClose();
        },
        onError: (err) =>
          setError(err instanceof Error ? err.message : "حدث خطأ"),
      }
    );
  };

  return (
    <Modal title="إضافة رصيد أو خصم" onClose={onClose}>
      <div className="space-y-3">
        <div role="group" aria-label="نوع التعديل" className="grid grid-cols-2 gap-2">
          {([
            { id: "credit", label: "إضافة رصيد" },
            { id: "discount", label: "خصم" },
          ] as const).map(opt => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={kind === opt.id}
              onClick={() => setKind(opt.id)}
              className={cn(
                "rounded-lg border px-3 py-2 text-sm font-medium transition cursor-pointer",
                kind === opt.id
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor={`${uid}-amount`} className="block text-xs font-medium text-slate-500">
              المبلغ
            </label>
            <div className="flex items-center rounded-lg border border-slate-200 overflow-hidden focus-within:border-indigo-400 transition">
              <span className="px-3 py-2.5 text-xs text-slate-400 bg-slate-50 border-l border-slate-200">
                ر.س
              </span>
              <input
                id={`${uid}-amount`}
                dir="ltr"
                inputMode="decimal"
                placeholder="0"
                value={amount}
                onChange={e => {
                  setAmount(e.target.value);
                  setError(null);
                }}
                className="flex-1 px-3 py-2.5 text-sm text-right outline-none bg-transparent"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${uid}-reason`} className="block text-xs font-medium text-slate-500">
              السبب
            </label>
            <input
              id={`${uid}-reason`}
              value={reason}
              placeholder="مثال: تعويض عن انقطاع الخدمة"
              onChange={e => {
                setReason(e.target.value);
                setError(null);
              }}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-500">
            {error}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-start gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          إلغاء
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={addCredit.isPending}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-70"
        >
          {addCredit.isPending ? (
            <><Loader2 className="h-4 w-4 animate-spin" />جارٍ الإضافة...</>
          ) : "إضافة"}
        </button>
      </div>
    </Modal>
  );
}

// ─── Change Plan Modal (internal, used from SubscriptionTab) ─────────────────

const TIMINGS = [
  { id: "now",        label: "فوراً (تناسب)" },
  { id: "next_cycle", label: "الدورة القادمة" },
] as const;

function InternalChangePlanModal({
  subscriberId,
  currentPlanId,
  onClose,
}: {
  subscriberId: number;
  currentPlanId: number;
  onClose: () => void;
}) {
  const uid             = useId();
  const { data: plansData } = usePlans();
  const plans           = plansData?.data.plans ?? [];
  const changePlan      = useChangePlan();

  const [planId,       setPlanId]      = useState(String(currentPlanId));
  const [branchCount,  setBranchCount] = useState("1");
  const [effective,    setEffective]   = useState<"now" | "next_cycle">("now");
  const [error,        setError]       = useState("");

  function handleSave() {
    setError("");
    if (!planId) return setError("يجب اختيار الباقة");
    changePlan.mutate(
      { id: subscriberId, plan_id: Number(planId), branch_count: branchCount ? Number(branchCount) : undefined, effective },
      { onSuccess: onClose, onError: (err) => setError(err instanceof Error ? err.message : "حدث خطأ") }
    );
  }

  return (
    <Modal title="تغيير الباقة" onClose={onClose}>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-plan`} className="block text-xs font-medium text-slate-500">الباقة الجديدة</label>
          <div className="relative">
            <select id={`${uid}-plan`} value={planId} onChange={e => setPlanId(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition cursor-pointer">
              <option value="">اختر الباقة</option>
              {plans.map(p => (
                <option key={p.id} value={String(p.id)}>
                  {p.name_ar} · {(p.price / 100).toLocaleString("en-US")} ر.س
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-branches`} className="block text-xs font-medium text-slate-500">عدد الفروع</label>
          <input id={`${uid}-branches`} dir="ltr" type="number" min={1} value={branchCount}
            onChange={e => setBranchCount(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-right outline-none focus:border-indigo-400 transition" />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${uid}-timing`} className="block text-xs font-medium text-slate-500">يسري</label>
          <div className="grid grid-cols-2 gap-2">
            {TIMINGS.map(opt => (
              <button key={opt.id} type="button" onClick={() => setEffective(opt.id)}
                className={cn("rounded-lg border px-3 py-2 text-sm font-medium transition cursor-pointer",
                  effective === opt.id ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                )}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      </div>
      <div className="mt-5 flex items-center justify-start gap-2">
        <button onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">إلغاء</button>
        <button onClick={handleSave} disabled={changePlan.isPending}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-70">
          {changePlan.isPending ? <><Loader2 className="h-4 w-4 animate-spin" />جارٍ الحفظ...</> : "تأكيد"}
        </button>
      </div>
    </Modal>
  );
}

// ─── Main Tab ─────────────────────────────────────────────────────────────────

type ModalType = "credit" | "plan" | null;

// صف (عنوان + قيمة) — العنوان على اليمين والقيمة على أقصى الشمال، وخط فاصل بين الصفوف
const ROW_CLS   = "flex items-center justify-between gap-3 py-3";
const LABEL_CLS = "text-xs font-medium text-slate-400 text-right";
const VALUE_CLS = "text-sm text-slate-700 font-semibold text-left";
const LIST_CLS  = "divide-y divide-slate-100";

export function SubscriptionTab({ subscriberId }: { subscriberId: number }) {
  const [modal, setModal] = useState<ModalType>(null);
  const closeModal = () => setModal(null);

  const { data: subData } = useSubscriber(subscriberId);
  const { data: usageData } = useSubscriberUsage(subscriberId);

  const sub         = subData?.data.subscriber;
  const usage       = usageData?.data.usage;
  const creditsBalance = usage?.credits_balance ?? 0;

  // Format helpers
  const fmt = (cents: number) =>
    (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 }) + " ر.س";

  const fmtDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" }) : "—";

  const formatStartMode = (mode: string) => {
    const modes: Record<string, string> = {
      'trial_14': 'تجربة 14 يوم',
      'trial_7': 'تجربة 7 أيام',
      'trial': 'تجربة',
      'paid': 'مدفوع',
      'immediate': 'فوري',
    };
    return modes[mode] || mode;
  };

  const formatStatus = (status: string) => {
    const statuses: Record<string, string> = {
      'trial': 'تجربة',
      'active': 'نشط',
      'suspended': 'موقوف',
      'cancelled': 'ملغي',
      'overdue': 'متأخر',
    };
    return statuses[status] || status;
  };

  const billingPeriodLabel: Record<string, string> = {
    monthly: "شهري",
    yearly: "سنوي",
  };

  const subscriptionRows = sub ? [
    { label: "الباقة",        value: sub.plan.name_ar },
    { label: "القيمة الشهرية", value: fmt(sub.subscription.monthly_amount) },
    { label: "الفروع",        value: `${sub.subscription.branch_count} فرع` },
    { label: "دورة الفوترة",  value: billingPeriodLabel[sub.subscription.billing_period] ?? sub.subscription.billing_period },
    { label: "التجديد",       value: fmtDate(sub.subscription.renews_at) },
    { label: "الخصم",         value: sub.subscription.discount_pct > 0 ? `${sub.subscription.discount_pct}%` : "—" },
  ] : [];

  const detailRows = sub ? [
    { label: "بداية الاشتراك", value: fmtDate(sub.subscription.starts_at) },
    { label: "نهاية التجربة",  value: fmtDate(sub.subscription.trial_ends_at) },
    { label: "طريقة البدء",    value: formatStartMode(sub.subscription.start_mode) },
    { label: "حالة الاشتراك",  value: formatStatus(sub.subscription.status) },
    { label: "فواتير الشهر",   value: String(sub.invoices_this_month) },
  ] : [];

  return (
    <div dir="rtl">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card p-5" style={{ boxShadow: SHADOW }}>
          <div className="flex items-center justify-between mb-4">
            {creditsBalance > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
                رصيد {fmt(creditsBalance)}
              </span>
            ) : <span />}
            <h2 className="text-sm font-bold text-slate-700">الاشتراك الحالي</h2>
          </div>

          {!sub ? (
            <div className={LIST_CLS}>
              {[0,1,2,3,4,5].map(i => (
                <div key={i} className={ROW_CLS}>
                  <div className="h-3 w-20 rounded bg-slate-100 animate-pulse" />
                  <div className="h-3 w-28 rounded bg-slate-100 animate-pulse" />
                </div>
              ))}
            </div>
          ) : (
            <dl className={LIST_CLS}>
              {subscriptionRows.map(row => (
                <div key={row.label} className={ROW_CLS}>
                  <dt className={LABEL_CLS}>{row.label}</dt>
                  <dd className={VALUE_CLS}>{row.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-5 flex items-center justify-start gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setModal("plan")}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
              تغيير الباقة
            </button>
            <button type="button" onClick={() => setModal("credit")}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 transition cursor-pointer">
              إضافة رصيد أو خصم
            </button>
          </div>
        </div>

        {/* معلومات الاشتراك الإضافية */}
        <div className="card p-5" style={{ boxShadow: SHADOW }}>
          <h2 className="text-sm font-bold text-slate-700 mb-4 text-right">تفاصيل الاشتراك</h2>
          {!sub ? (
            <div className={LIST_CLS}>
              {[0,1,2,3,4].map(i => (
                <div key={i} className={ROW_CLS}>
                  <div className="h-3 w-20 rounded bg-slate-100 animate-pulse" />
                  <div className="h-3 w-28 rounded bg-slate-100 animate-pulse" />
                </div>
              ))}
            </div>
          ) : (
            <dl className={LIST_CLS}>
              {detailRows.map(row => (
                <div key={row.label} className={ROW_CLS}>
                  <dt className={LABEL_CLS}>{row.label}</dt>
                  <dd className={VALUE_CLS}>{row.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {modal === "credit" && <AddCreditModal subscriberId={subscriberId} onClose={closeModal} />}
      {modal === "plan" && sub && (
        <InternalChangePlanModal
          subscriberId={subscriberId}
          currentPlanId={sub.plan.id}
          onClose={closeModal}
        />
      )}
    </div>
  );
}