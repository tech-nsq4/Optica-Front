import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ChevronLeft, RotateCcw, Loader2, AlertCircle, SearchX, X } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import {
  useOrder,
  useUpdateOrderStage,
  useNotifyOrder,
  useDeliverOrder,
} from "@/admin/hooks/useOrders";
import type { NotifyPayload, DeliverPayload } from "@/admin/services/orders.service";
import {
  Stepper,
  CustomerCard,
  BillingCard,
  RxTable,
  SpecsCard,
  OrderLog,
  MessageModal,
  DeliverModal,
} from "./components";
import { NEXT_STAGE, PREV_STAGE, NEXT_LABEL, PREV_LABEL } from "./constants";
import { SHADOW, ordersData, type OrderStatus, type GlassesOrder } from ".";
import {
  localToApiStage,
  apiStageToLocal,
  getStage,
  customerName,
  errorMessage,
  normalizeOrder,
} from ".";

// ─── Mock Status (للبيانات التجريبية فقط) ────────────────────────────────────

function mockStatus(order: GlassesOrder): OrderStatus {
  if (["J-1047", "J-1046"].includes(order.id)) return "new";
  if (["J-1044", "J-1043"].includes(order.id)) return "lab";
  if (["J-1045"].includes(order.id)) return "quality";
  if (["J-1042", "J-1041"].includes(order.id)) return "ready";
  return "delivered";
}

// ─── Status badge ────────────────────────────────────────────────────────────

const STATUS_BADGE: Record<OrderStatus, { label: string; className: string; dot: string }> = {
  new:       { label: "طلب جديد",        className: "bg-indigo-50 text-indigo-700 border-indigo-200",   dot: "bg-indigo-500" },
  lab:       { label: "في المعمل",        className: "bg-amber-50 text-amber-700 border-amber-200",      dot: "bg-amber-500" },
  quality:   { label: "الجودة والتركيب", className: "bg-purple-50 text-purple-700 border-purple-200",   dot: "bg-purple-500" },
  ready:     { label: "جاهزة للتسليم",    className: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  delivered: { label: "سُلِّمت",          className: "bg-slate-100 text-slate-600 border-slate-200",     dot: "bg-slate-400" },
};

function StatusBadge({ status }: { status: OrderStatus }) {
  const cfg = STATUS_BADGE[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold",
        cfg.className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </span>
  );
}

// ─── Small pieces ────────────────────────────────────────────────────────────

function MetaItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium text-slate-400 mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-slate-700 truncate">{children}</p>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="p-5 w-full min-h-full animate-pulse" dir="rtl" aria-busy="true">
      <div className="h-4 w-48 rounded bg-slate-200 mb-4" />
      <div className="rounded-2xl bg-white px-6 py-5 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="h-7 w-72 rounded bg-slate-200" />
            <div className="h-4 w-56 rounded bg-slate-100" />
          </div>
          <div className="h-10 w-40 rounded-xl bg-slate-200" />
        </div>
        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="h-12 rounded-xl bg-slate-100" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5">
          <div className="h-48 rounded-2xl bg-white" style={{ boxShadow: SHADOW }} />
          <div className="h-64 rounded-2xl bg-white" style={{ boxShadow: SHADOW }} />
        </div>
        <div className="flex flex-col gap-5 lg:col-span-2">
          <div className="h-40 rounded-2xl bg-white" style={{ boxShadow: SHADOW }} />
          <div className="h-48 rounded-2xl bg-white" style={{ boxShadow: SHADOW }} />
        </div>
      </div>
    </div>
  );
}

function StateCard({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  message?: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-5" dir="rtl">
      <div
        className="w-full max-w-sm rounded-2xl bg-white px-8 py-10 text-center"
        style={{ boxShadow: SHADOW }}
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
          {icon}
        </div>
        <h2 className="text-base font-bold text-slate-800">{title}</h2>
        {message && <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{message}</p>}
        <button
          type="button"
          onClick={onAction}
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition cursor-pointer active:scale-95"
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
// الصفحة كلها RTL: أول عنصر في أي flex بيبقى على اليمين، والنص بيبدأ من اليمين.
// القيم اللي بتتكتب LTR (رقم الطلب، التواريخ، رقم الفاتورة) ملفوفة بـ <bdi>
// عشان ما تقلبش ترتيب الفواصل والكلام العربي اللي حواليها.

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const orderQuery = useOrder(id);
  const updateStage = useUpdateOrderStage();
  const notifyMut = useNotifyOrder();
  const deliverMut = useDeliverOrder();

  const rawLive = orderQuery.data?.data?.order as GlassesOrder | undefined;
  const liveOrder = rawLive && Object.keys(rawLive).length > 0 ? normalizeOrder(rawLive) : undefined;
  const mockOrder = id ? ordersData.find((o) => o.id === id) : undefined;
  const order = liveOrder ?? mockOrder;

  const [override, setOverride] = useState<{ id: string; status: OrderStatus } | null>(null);
  const [showMessage, setShowMessage] = useState(false);
  const [showDeliver, setShowDeliver] = useState(false);

  const liveStatus = apiStageToLocal(getStage(liveOrder));
  const baseStatus: OrderStatus =
    liveStatus ?? (liveOrder ? "new" : order ? mockStatus(order) : "new");
  const status: OrderStatus = override && override.id === id ? override.status : baseStatus;

  async function settle() {
    const res = await orderQuery.refetch();
    if (res.data?.data?.order && apiStageToLocal(getStage(res.data.data.order))) {
      setOverride(null);
    }
  }

  function handleStageChange(next: OrderStatus) {
    if (!id || next === status) return;
    if (next === "delivered") {
      if (status === "ready") setShowDeliver(true);
      return;
    }
    const before = override;
    updateStage.reset();
    setOverride({ id, status: next });
    updateStage.mutate(
      { orderId: id, payload: { stage: localToApiStage(next) as never } },
      {
        onSuccess: () => void settle(),
        onError: () => setOverride(before),
      },
    );
  }

  function closeMessage() {
    notifyMut.reset();
    setShowMessage(false);
  }

  function closeDeliver() {
    deliverMut.reset();
    setShowDeliver(false);
  }

  // ─── Loading & Error States ──────────────────────────────────────────────

  if (orderQuery.isError) {
    return (
      <StateCard
        icon={<AlertCircle className="h-6 w-6 text-rose-500" />}
        title="حدث خطأ في تحميل الطلب"
        message={errorMessage(orderQuery.error)}
        actionLabel="إعادة المحاولة"
        onAction={() => void orderQuery.refetch()}
      />
    );
  }

  if (orderQuery.isLoading && !order) {
    return <PageSkeleton />;
  }

  if (!order) {
    return (
      <StateCard
        icon={<SearchX className="h-6 w-6 text-slate-400" />}
        title="الطلب غير موجود"
        message="ربما تم حذفه أو أن الرابط غير صحيح."
        actionLabel="العودة للطلبات"
        onAction={() => navigate("/admin/orders")}
      />
    );
  }

  const prevSt = PREV_STAGE[status];
  const nextSt = NEXT_STAGE[status];
  const isBusy = updateStage.isPending;

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="p-5 w-full min-h-full text-right" dir="rtl">
      {/* Breadcrumb */}
      <nav
        aria-label="مسار التنقل"
        className="flex items-center gap-1.5 text-xs text-slate-400 mb-4"
      >
        <Link to="/admin/orders" className="hover:text-indigo-600 transition font-medium">
          طلبات النظارات
        </Link>
        <ChevronLeft className="h-3 w-3 shrink-0" aria-hidden="true" />
        <bdi className="font-semibold text-slate-600">{order.id}</bdi>
      </nav>

      {/* Stage update error */}
      {updateStage.isError && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-500" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-rose-700">تعذّر تحديث مرحلة الطلب</p>
              <p className="text-xs text-rose-600/80 mt-0.5">{errorMessage(updateStage.error)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => updateStage.reset()}
            className="text-rose-400 hover:text-rose-600 transition cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-2xl bg-white mb-5 overflow-hidden" style={{ boxShadow: SHADOW }}>
        <div className="px-6 pt-5 pb-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            {/* العنوان والحالة */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-extrabold text-slate-800">
                  طلب <bdi>{order.id}</bdi>
                </h1>
                <StatusBadge status={status} />
              </div>
              <p className="mt-1 text-sm text-slate-500">
                العميل: <span className="font-semibold text-slate-700">{customerName(order.customer)}</span>
              </p>
            </div>

            {/* الإجراءات */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {nextSt && (
                <button
                  type="button"
                  onClick={() =>
                    nextSt === "delivered" ? setShowDeliver(true) : handleStageChange(nextSt)
                  }
                  disabled={isBusy}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed",
                    nextSt === "delivered"
                      ? "bg-emerald-600 hover:bg-emerald-500"
                      : "bg-indigo-700 hover:bg-indigo-600",
                  )}
                >
                  {isBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  {nextSt === "delivered"
                    ? NEXT_LABEL[status]
                    : `نقل إلى: ${NEXT_LABEL[status]}`}
                  {!isBusy && <ChevronLeft className="h-4 w-4" aria-hidden="true" />}
                </button>
              )}
              {prevSt && (
                <button
                  type="button"
                  onClick={() => handleStageChange(prevSt)}
                  disabled={isBusy}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {PREV_LABEL[status]}
                </button>
              )}
            </div>
          </div>

          {/* بيانات الطلب */}
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-slate-100 pt-4 sm:grid-cols-3 lg:grid-cols-4">
            {order.createdDate && (
              <MetaItem label="تاريخ الإنشاء">
                <bdi>{order.createdDate}</bdi>
              </MetaItem>
            )}
            {order.invoiceRef && (
              <MetaItem label="رقم الفاتورة">
                <bdi>{order.invoiceRef}</bdi>
              </MetaItem>
            )}
            {order.branch && <MetaItem label="الفرع">{order.branch}</MetaItem>}
            {order.lab && <MetaItem label="المعمل">{order.lab}</MetaItem>}
          </dl>
        </div>

        {/* Stepper — مقفول بعد التسليم عشان ما نلغي تسليم بالغلط */}
        <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-4">
          <Stepper
            status={status}
            onStep={handleStageChange}
            disabled={status === "delivered" || isBusy}
          />
        </div>
      </div>

      {/* Body: العميل والفاتورة على اليمين، والتفاصيل جنبهم */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-1">
          <CustomerCard order={order} onMessage={() => setShowMessage(true)} />
          <BillingCard
            order={order}
            status={status}
            onOpenDeliver={() => setShowDeliver(true)}
          />
        </div>

        <div className="flex flex-col gap-5 lg:col-span-2">
          <RxTable order={order} />
          <SpecsCard order={order} />
          <OrderLog order={order} status={status} />
        </div>
      </div>

      {/* Modals */}
      {showMessage && (
        <MessageModal
          order={order}
          isSending={notifyMut.isPending}
          error={notifyMut.isError ? errorMessage(notifyMut.error) : null}
          onSend={(payload: NotifyPayload) => {
            if (id) notifyMut.mutate({ orderId: id, payload }, { onSuccess: closeMessage });
          }}
          onClose={closeMessage}
        />
      )}
      {showDeliver && (
        <DeliverModal
          order={order}
          isPending={deliverMut.isPending}
          error={deliverMut.isError ? errorMessage(deliverMut.error) : null}
          onConfirm={(payload: DeliverPayload) => {
            if (!id) return;
            deliverMut.mutate(
              { orderId: id, payload },
              {
                onSuccess: () => {
                  setOverride({ id, status: "delivered" });
                  closeDeliver();
                  void settle();
                },
              },
            );
          }}
          onClose={closeDeliver}
        />
      )}
    </div>
  );
}