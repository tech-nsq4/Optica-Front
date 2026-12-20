import { useState } from "react";
import { CreditCard, Receipt, Wallet, Layers, Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useSubscriber, useSubscriberUsage } from "@/super-admin/hooks/useSubscribers";
import { formatDate, formatSAR, STATUS_META } from "@/shared/lib/format";
import { Button, Card, CardHeader, InfoRow } from "./ui";
import { AddCreditModal, ChangePlanModal } from "./StoreModals";

const BILLING: Record<string, string>    = { monthly: "شهري", yearly: "سنوي", annual: "سنوي", quarterly: "ربع سنوي" };
const START_MODE: Record<string, string> = {
  trial_14: "تجربة 14 يوم", trial_7: "تجربة 7 أيام", trial: "تجربة", paid: "مدفوع", immediate: "فوري",
};

function RowsSkeleton({ n }: { n: number }) {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="flex items-center justify-between py-3.5">
          <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-28 animate-pulse rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function SubscriptionTab({ subscriberId }: { subscriberId: number }) {
  const [modal, setModal] = useState<"credit" | "plan" | null>(null);
  const close = () => setModal(null);

  const { data: subData, isLoading } = useSubscriber(subscriberId);
  const { data: usageData }          = useSubscriberUsage(subscriberId);

  const s       = subData?.data.subscriber;
  const sub     = s?.subscription;
  const credits = usageData?.data.usage.credits_balance ?? 0;
  const st      = STATUS_META[sub?.status ?? ""];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* الاشتراك الحالي */}
      <Card className="p-5">
        <CardHeader
          icon={CreditCard}
          title="الاشتراك الحالي"
          action={st && (
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1", st.pill)}>
              <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
              {st.label}
            </span>
          )}
        />

        {isLoading ? <RowsSkeleton n={6} /> : !s || !sub ? (
          <p className="py-10 text-center text-sm text-slate-400">لا يوجد اشتراك لهذا المحل</p>
        ) : (
          <>
            <div className="mb-3 rounded-xl bg-gradient-to-l from-indigo-50 to-violet-50 p-4">
              <p className="text-xs font-medium text-indigo-400">القيمة الشهرية</p>
              <p className="mt-1 text-3xl font-extrabold text-indigo-700">{formatSAR(sub.monthly_amount)}</p>
              <p className="mt-1 text-xs text-indigo-500">
                باقة {s.plan.name_ar} · {sub.branch_count} {sub.branch_count === 1 ? "فرع" : "فروع"}
              </p>
            </div>
            <dl className="divide-y divide-slate-100">
              <InfoRow label="الباقة">{s.plan.name_ar}</InfoRow>
              <InfoRow label="الفروع">{sub.branch_count}</InfoRow>
              <InfoRow label="دورة الفوترة">{BILLING[sub.billing_period] ?? sub.billing_period}</InfoRow>
              <InfoRow label="التجديد القادم">{formatDate(sub.renews_at)}</InfoRow>
              <InfoRow label="الخصم">{sub.discount_pct > 0 ? `${sub.discount_pct}%` : "—"}</InfoRow>
            </dl>
          </>
        )}

        <div className="mt-5 border-t border-slate-100 pt-4">
          <Button icon={Layers} disabled={!s} onClick={() => setModal("plan")}>تغيير الباقة</Button>
        </div>
      </Card>

      <div className="space-y-4">
        {/* الرصيد */}
        <Card className="p-5">
          <CardHeader icon={Wallet} title="رصيد الحساب" />
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-3xl font-extrabold text-slate-800">{formatSAR(credits)}</p>
              <p className="mt-1 text-xs text-slate-400">
                {credits > 0 ? "يُخصم تلقائياً من الفواتير القادمة" : "لا يوجد رصيد حالياً"}
              </p>
            </div>
            <Button variant="primary" icon={Plus} onClick={() => setModal("credit")}>رصيد أو خصم</Button>
          </div>
        </Card>

        {/* التفاصيل */}
        <Card className="p-5">
          <CardHeader icon={Receipt} title="تفاصيل الاشتراك" />
          {isLoading ? <RowsSkeleton n={5} /> : !s || !sub ? (
            <p className="py-6 text-center text-sm text-slate-400">—</p>
          ) : (
            <dl className="divide-y divide-slate-100">
              <InfoRow label="بداية الاشتراك">{formatDate(sub.starts_at)}</InfoRow>
              <InfoRow label="نهاية التجربة">{formatDate(sub.trial_ends_at)}</InfoRow>
              <InfoRow label="طريقة البدء">{START_MODE[sub.start_mode] ?? sub.start_mode}</InfoRow>
              <InfoRow label="حالة الاشتراك">{STATUS_META[sub.status]?.label ?? sub.status}</InfoRow>
              <InfoRow label="فواتير هذا الشهر">{s.invoices_this_month.toLocaleString("en-US")}</InfoRow>
            </dl>
          )}
        </Card>
      </div>

      {modal === "credit" && <AddCreditModal subscriberId={subscriberId} onClose={close} />}
      {modal === "plan" && s && (
        <ChangePlanModal
          subscriberId={subscriberId}
          currentPlanId={s.plan.id}
          currentBranchCount={sub?.branch_count ?? s.branches_count}
          onClose={close}
        />
      )}
    </div>
  );
}