import { useState } from "react";
import { useParams } from "react-router-dom";
import { Wallet, Receipt, Building2, ShieldCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { StoreDetailHeader } from "./components/StoreDetailHeader";
import { StoreDetailTabs }   from "./components/StoreDetailTabs";
import { UsageCard }         from "./components/UsageCard";
import { StoreInfoCard }     from "./components/StoreInfoCard";
import { SubscriptionTab }   from "./components/SubscriptionTab";
import { BranchesTab }       from "./components/BranchesTab";
import { UsersTab }          from "./components/UsersTab";
import { PlatformLogTab }    from "./components/PlatformLogTab";
import {
  LoginModal, ChangePlanModal, SuspendModal, ActivateModal, EditStoreModal, DeleteStoreModal,
} from "./components/StoreModals";
import { Card, Button } from "./components/ui";
import { useSubscriber, useSubscriberUsage } from "@/super-admin/hooks/useSubscribers";
import { formatSAR, timeAgo } from "@/shared/lib/format";

type ModalType = "login" | "plan" | "suspend" | "activate" | "delete" | "edit" | null;

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-32">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
    </div>
  );
}

function Kpi({ icon: Icon, label, value, tint, sub }: {
  icon: LucideIcon; label: string; value: string; tint: string; sub?: string;
}) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", tint)}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="truncate text-xl font-extrabold text-slate-800">{value}</p>
        {sub && <p className="text-[11px] text-slate-400">{sub}</p>}
      </div>
    </Card>
  );
}

export function StoreDetailPage() {
  const { id } = useParams<{ id: string }>();
  const numId  = Number(id);
  const [modal, setModal] = useState<ModalType>(null);
  const [tab, setTab]     = useState("overview");
  const close = () => setModal(null);

  const { data, isLoading, isError, refetch } = useSubscriber(numId);
  const usageQuery = useSubscriberUsage(numId);
  const s = data?.data.subscriber;

  if (isLoading) return <PageLoader />;

  if (isError || !s) {
    return (
      <div className="mx-auto max-w-md py-24 text-center" dir="rtl">
        <p className="text-sm font-semibold text-red-600">تعذّر تحميل بيانات المحل</p>
        <p className="mt-1 text-xs text-slate-400">تأكد من الاتصال أو من وجود المحل.</p>
        <Button variant="primary" className="mt-4" onClick={() => refetch()}>إعادة المحاولة</Button>
      </div>
    );
  }

  const usersCount = usageQuery.data?.data.usage.users.used ?? s.users_count;
  const linked = s.zatca?.linked_branches ?? 0;
  const totalB = s.zatca?.total_branches ?? 0;

  return (
    <div className="mx-auto max-w-[1400px] space-y-4 p-5" dir="rtl">
      <StoreDetailHeader
        subscriber={s}
        onLogin={() => setModal("login")}
        onChangePlan={() => setModal("plan")}
        onSuspend={() => setModal("suspend")}
        onActivate={() => setModal("activate")}
        onDelete={() => setModal("delete")}
      />

      <StoreDetailTabs
        active={tab}
        onChange={setTab}
        counts={{ zatka: s.branches_count, users: usersCount }}
      />

      {tab === "overview" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Kpi icon={Wallet}    tint="bg-indigo-50 text-indigo-600"   label="القيمة الشهرية"   value={formatSAR(s.subscription?.monthly_amount)} />
            <Kpi icon={Receipt}   tint="bg-emerald-50 text-emerald-600" label="فواتير هذا الشهر" value={s.invoices_this_month.toLocaleString("en-US")} />
            <Kpi icon={Building2} tint="bg-sky-50 text-sky-600"         label="الفروع"           value={String(s.branches_count)} sub={`${usersCount} مستخدم`} />
            <Kpi
              icon={ShieldCheck}
              tint={totalB > 0 && linked === totalB ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-500"}
              label="الربط مع زاتكا"
              value={`${linked}/${totalB}`}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <UsageCard
              usage={usageQuery.data?.data.usage}
              loading={usageQuery.isLoading}
              error={usageQuery.isError}
            />
            <StoreInfoCard
              subscriberId={s.id}
              info={{
                owner:         s.owner.name,
                phone:         s.owner.phone,
                email:         s.owner.email,
                taxNumber:     s.vat_number ?? "—",
                commercialReg: s.cr_number  ?? "—",
                city:          s.city       ?? "—",
                lastActive:    timeAgo(s.last_activity_at),
              }}
              onEdit={() => setModal("edit")}
            />
          </div>
        </div>
      )}

      {tab === "subscription" && <SubscriptionTab subscriberId={s.id} />}
      {tab === "zatka"        && <BranchesTab subscriberId={s.id} />}
      {tab === "users"        && <UsersTab subscriberId={s.id} />}
      {tab === "log"          && <PlatformLogTab subscriberId={s.id} />}

      {modal === "login"    && <LoginModal subscriberId={s.id} storeName={s.name} onClose={close} />}
      {modal === "plan"     && (
        <ChangePlanModal
          subscriberId={s.id}
          currentPlanId={s.plan.id}
          currentBranchCount={s.subscription?.branch_count ?? s.branches_count}
          onClose={close}
        />
      )}
      {modal === "suspend"  && <SuspendModal  id={s.id} name={s.name} onClose={close} />}
      {modal === "activate" && <ActivateModal id={s.id} name={s.name} onClose={close} />}
      {modal === "delete"   && <DeleteStoreModal id={s.id} name={s.name} onClose={close} />}
      {modal === "edit"     && (
        <EditStoreModal
          subscriberId={s.id}
          name={s.name}
          slug={s.slug}
          phone={s.owner.phone}
          email={s.owner.email}
          onClose={close}
        />
      )}
    </div>
  );
}