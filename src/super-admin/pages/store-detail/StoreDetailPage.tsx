import { useState } from "react";
import { useParams } from "react-router-dom";
import { StoreDetailHeader } from "./components/StoreDetailHeader";
import { StoreDetailTabs }   from "./components/StoreDetailTabs";
import { UsageCard }         from "./components/UsageCard";
import { StoreInfoCard }     from "./components/StoreInfoCard";
import { SubscriptionTab }   from "./components/SubscriptionTab";
import { BranchesTab }       from "./components/BranchesTab";
import { UsersTab }          from "./components/UsersTab";
import { PlatformLogTab }    from "./components/PlatformLogTab";
import {
  LoginModal,
  ChangePlanModal,
  SuspendModal,
  EditStoreModal,
  DeleteStoreModal,
} from "./components/StoreModals";
import { useSubscriber, useSubscriberUsage } from "@/super-admin/hooks/useSubscribers";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

type ModalType = "login" | "plan" | "suspend" | "delete" | "edit" | null;

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-32">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
  });
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return "الآن";
  if (mins < 60) return `قبل ${mins} دقيقة`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `قبل ${hrs} ساعة`;
  return `قبل ${Math.floor(hrs / 24)} أيام`;
}

export function StoreDetailPage() {
  const { id }            = useParams<{ id: string }>();
  const numId             = Number(id);
  const [modal, setModal] = useState<ModalType>(null);
  const [tab,   setTab]   = useState("overview");

  const { data, isLoading, isError } = useSubscriber(numId);
  const usageQuery                   = useSubscriberUsage(numId);

  const s = data?.data.subscriber;

  if (isLoading) return <PageLoader />;
  if (isError || !s) return (
    <div className="flex items-center justify-center py-32 text-sm text-red-500">
      تعذّر تحميل بيانات المحل
    </div>
  );

  const initials = s.name.split(" ").map((w) => w[0]).join("").slice(0, 2);

  // Fallback UsageData built from subscriber fields while real usage loads
  const fallbackUsage = {
    plan:                  s.plan,
    branches:              { used: s.branches_count,        limit: s.subscription.branch_count },
    users:                 { used: s.users_count,            limit: 10 },
    sms:                   { used: 0,                        limit: 1000 },
    storage:               { used_bytes: 0,                  limit_bytes: null },
    invoices_this_month:   s.invoices_this_month,
    shop_sales_this_month: s.subscription.monthly_amount,
    credits_balance:       0,
  };

  const usageData = usageQuery.data?.data.usage ?? fallbackUsage;

  return (
    <div className="p-5 max-w-6xl mx-auto space-y-4" dir="rtl">

      <StoreDetailHeader
        name={s.name}
        initials={initials}
        slug={s.slug}
        since={formatDate(s.created_at)}
        status={s.status}
        onLogin={() => setModal("login")}
        onChangePlan={() => setModal("plan")}
        onSuspend={() => setModal("suspend")}
        onDelete={() => setModal("delete")}
      />

      <StoreDetailTabs active={tab} onChange={setTab} />

      {tab === "overview" && (
        <div className="grid grid-cols-2 gap-4">
          <UsageCard
            usage={usageData}
            loading={usageQuery.isLoading}
          />
          <StoreInfoCard
            subscriberId={s.id}
            info={{
              owner:         s.owner.name,
              phone:         s.owner.phone,
              email:         s.owner.email,
              taxNumber:     s.vat_number  ?? "—",
              commercialReg: s.cr_number   ?? "—",
              city:          s.city        ?? "—",
              lastActive:    timeAgo(s.last_activity_at),
            }}
            onEdit={() => setModal("edit")}
          />
        </div>
      )}

      {tab === "subscription" && (
        <SubscriptionTab subscriberId={s.id} />
      )}
      {tab === "zatka" && <BranchesTab subscriberId={s.id} />}
      {tab === "users" && <UsersTab subscriberId={s.id} />}
      {tab === "log"   && <PlatformLogTab subscriberId={s.id} />}

      {!["overview", "subscription", "zatka", "users", "log"].includes(tab) && (
        <div
          className="card p-12 text-center text-slate-400 text-sm"
          style={{ boxShadow: SHADOW }}
        >
          سيتم بناء هذا القسم قريباً
        </div>
      )}

      {modal === "login" && (
        <LoginModal subscriberId={s.id} onClose={() => setModal(null)} />
      )}
      {modal === "plan" && (
        <ChangePlanModal
          subscriberId={s.id}
          currentPlanId={s.plan.id}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "suspend" && (
        <SuspendModal id={s.id} name={s.name} onClose={() => setModal(null)} />
      )}
      {modal === "delete" && (
        <DeleteStoreModal id={s.id} name={s.name} onClose={() => setModal(null)} />
      )}
      {modal === "edit" && (
        <EditStoreModal
          subscriberId={s.id}
          name={s.name}
          slug={s.slug}
          phone={s.owner.phone}
          email={s.owner.email}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
