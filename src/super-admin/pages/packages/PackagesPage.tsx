import { useMemo, useState } from "react";
import { Plus, Layers, Info, Check, Minus, Building2, Users, MessageSquare, Pencil, Ban, Power, Crown } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { usePlans, useDeletePlan, useActivatePlan } from "@/super-admin/hooks/usePlans";
import type { Plan } from "@/super-admin/services/plans.service";
import { formatSAR } from "@/shared/lib/format";
import { Button, Card, ErrorText, Modal, ModalFooter } from "@/super-admin/components/ui";
import { EditPlanModal } from "./components/EditPlanModal";
import { FEATURES } from "./components/plan-features";

const ACCENT: Record<string, { bar: string; tint: string }> = {
  basic:        { bar: "from-slate-400 to-slate-500",    tint: "bg-slate-100 text-slate-600" },
  professional: { bar: "from-indigo-500 to-violet-500",  tint: "bg-indigo-50 text-indigo-600" },
  enterprise:   { bar: "from-violet-500 to-fuchsia-500", tint: "bg-violet-50 text-violet-600" },
};
const DEFAULT_ACCENT = { bar: "from-sky-400 to-indigo-500", tint: "bg-sky-50 text-sky-600" };

function PlanCard({ plan, popular, onEdit, onDeactivate, onActivate, activating }: {
  plan: Plan; popular: boolean; activating: boolean;
  onEdit: () => void; onDeactivate: () => void; onActivate: () => void;
}) {
  const accent = ACCENT[plan.slug] ?? DEFAULT_ACCENT;
  const subs   = plan.subscribers ?? { total: 0, active: 0, trial: 0 };
  const feats  = plan.features ?? {};
  const enabled = FEATURES.filter(f => feats[f.key]).length;
  const contract = !(plan.price > 0);

  return (
    <Card className={cn("flex flex-col overflow-hidden", !plan.is_active && "opacity-75")}>
      <div className={cn("h-1.5 bg-gradient-to-l", accent.bar)} />

      <div className="flex flex-1 flex-col p-5">
        {/* الاسم والشارات */}
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-xl font-extrabold text-slate-800">{plan.name_ar}</h2>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {popular && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 ring-1 ring-amber-100">
                <Crown className="h-3 w-3" /> الأكثر اشتراكاً
              </span>
            )}
            {!plan.is_active && <span className="rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600 ring-1 ring-red-100">معطّلة</span>}
            {plan.is_active && !plan.is_public && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">غير معلنة</span>}
          </div>
        </div>

        {/* السعر */}
        <div className="mt-4 min-h-[3.5rem]">
          {contract ? (
            <p className="text-2xl font-extrabold text-slate-800">حسب العقد</p>
          ) : (
            <p className="flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold tracking-tight text-slate-800">{formatSAR(plan.price, false)}</span>
              <span className="text-sm font-semibold text-slate-400">ر.س</span>
              <span className="text-xs text-slate-400">{plan.pricing === "per_branch" ? "/ فرع / شهرياً" : "للمحل / شهرياً"}</span>
            </p>
          )}
        </div>

        {/* المشتركون */}
        <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3">
          <div>
            <p className="text-[11px] text-slate-400">المشتركون</p>
            <p className="text-xl font-extrabold text-slate-800">{subs.total}</p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold">
            <span className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-700">{subs.active} نشط</span>
            <span className="rounded-md bg-sky-50 px-2 py-1 text-sky-700">{subs.trial} تجربة</span>
          </div>
        </div>

        {/* الحدود */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { icon: Building2,     label: "فروع",     value: plan.branch_limit != null ? String(plan.branch_limit) : "∞" },
            { icon: Users,         label: "مستخدمين", value: plan.user_limit != null ? String(plan.user_limit) : "∞" },
            { icon: MessageSquare, label: "رسالة",    value: plan.sms_quota.toLocaleString("en-US") },
          ].map(l => {
            const Icon = l.icon;
            return (
              <div key={l.label} className="rounded-xl border border-slate-100 p-2.5 text-center">
                <Icon className="mx-auto h-4 w-4 text-slate-300" />
                <p className="mt-1 text-sm font-extrabold text-slate-700">{l.value}</p>
                <p className="text-[10px] text-slate-400">{l.label}</p>
              </div>
            );
          })}
        </div>

        {/* الوحدات */}
        <div className="mt-4 flex-1">
          <p className="mb-2 flex items-center justify-between text-xs font-bold text-slate-500">
            الوحدات
            <span className={cn("rounded-md px-1.5 text-[11px]", accent.tint)}>{enabled}/{FEATURES.length}</span>
          </p>
          <ul className="space-y-1.5">
            {FEATURES.map(f => {
              const on = !!feats[f.key];
              return (
                <li key={f.key} className={cn("flex items-center gap-2.5 text-sm", on ? "text-slate-700" : "text-slate-300")}>
                  <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full", on ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-300")}>
                    {on ? <Check className="h-3 w-3" strokeWidth={3} /> : <Minus className="h-3 w-3" />}
                  </span>
                  <span className={cn(!on && "line-through decoration-slate-200")}>{f.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* الإجراءات */}
        <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
          <Button icon={Pencil} onClick={onEdit} className="flex-1">تعديل</Button>
          {plan.is_active ? (
            <Button variant="danger" icon={Ban} onClick={onDeactivate} aria-label="تعطيل" title="تعطيل الباقة" />
          ) : (
            <Button variant="primary" icon={Power} loading={activating} onClick={onActivate} title="إعادة تفعيل">تفعيل</Button>
          )}
        </div>
      </div>
    </Card>
  );
}

export function PackagesPage() {
  const { data, isLoading, isError, refetch } = usePlans();
  const plans = data?.data.plans ?? [];

  const [editPlan, setEditPlan]     = useState<Plan | null | "new">(null);
  const [deactivating, setDeactivating] = useState<Plan | null>(null);
  const deactivate = useDeletePlan();
  const activate   = useActivatePlan();

  const popularId = useMemo(() => {
    const live = plans.filter(p => p.is_active);
    if (live.length < 2) return null;
    const top = live.reduce((a, b) => ((b.subscribers?.total ?? 0) > (a.subscribers?.total ?? 0) ? b : a));
    return (top.subscribers?.total ?? 0) > 0 ? top.id : null;
  }, [plans]);

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 p-5" dir="rtl">
      <Card className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
            <Layers className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">الباقات والأسعار</h1>
            <p className="mt-1 text-sm text-slate-400">
              {plans.length > 0 ? `${plans.length} باقات` : "إدارة باقات الاشتراك"}
            </p>
          </div>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setEditPlan("new")}>باقة جديدة</Button>
      </Card>

      <div className="flex items-start gap-2.5 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm leading-6 text-sky-800">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        تعديل السعر يسري على المشتركين الجدد فقط، والحاليون عند التجديد بعد إشعار 30 يوماً.
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {[1, 2, 3].map(i => <div key={i} className="h-[680px] animate-pulse rounded-2xl bg-white" />)}
        </div>
      ) : isError ? (
        <Card className="p-14 text-center">
          <p className="text-sm font-semibold text-red-600">تعذّر تحميل الباقات</p>
          <Button variant="primary" className="mt-4" onClick={() => refetch()}>إعادة المحاولة</Button>
        </Card>
      ) : plans.length === 0 ? (
        <Card className="flex flex-col items-center p-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-300"><Layers className="h-7 w-7" /></span>
          <p className="mt-3 text-sm font-semibold text-slate-600">لا توجد باقات بعد</p>
          <Button variant="primary" icon={Plus} className="mt-4" onClick={() => setEditPlan("new")}>أنشئ أول باقة</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.map(p => (
            <PlanCard
              key={p.id} plan={p} popular={p.id === popularId}
              activating={activate.isPending && activate.variables === p.id}
              onEdit={() => setEditPlan(p)}
              onDeactivate={() => { deactivate.reset(); setDeactivating(p); }}
              onActivate={() => activate.mutate(p.id)}
            />
          ))}
        </div>
      )}

      {editPlan && (
        <EditPlanModal plan={editPlan === "new" ? null : editPlan} onClose={() => setEditPlan(null)} />
      )}

      {deactivating && (
        <Modal title="تعطيل الباقة" subtitle={deactivating.name_ar} icon={Ban} tone="red" onClose={() => setDeactivating(null)}>
          <p className="text-sm leading-6 text-slate-600">
            لن تظهر الباقة للمشتركين الجدد بعد التعطيل.
            {(deactivating.subscribers?.total ?? 0) > 0 && (
              <> المشتركون الحاليون ({deactivating.subscribers?.total}) يفضلوا على باقتهم لحد ما تغيّرها لهم.</>
            )}
          </p>
          <div className="mt-3">
            <ErrorText>
              {deactivate.isError ? (deactivate.error instanceof Error ? deactivate.error.message : "حدث خطأ أثناء التعطيل") : ""}
            </ErrorText>
          </div>
          <ModalFooter>
            <Button variant="danger-solid" icon={Ban} loading={deactivate.isPending}
              onClick={() => deactivate.mutate(deactivating.id, { onSuccess: () => setDeactivating(null) })}>
              تعطيل الباقة
            </Button>
            <Button onClick={() => setDeactivating(null)}>إلغاء</Button>
          </ModalFooter>
        </Modal>
      )}
    </div>
  );
}