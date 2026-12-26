import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ChevronLeft, RotateCcw, Loader2, AlertCircle, SearchX, X, Glasses } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useOrder, useUpdateOrderStage, useNotifyOrder, useDeliverOrder } from "@/admin/hooks/useOrders";
import type { NotifyPayload, DeliverPayload } from "@/admin/services/orders.service";
import {
  Stepper, CustomerCard, BillingCard, RxTable, SpecsCard, OrderLog, MessageModal, DeliverModal,
} from "./components";
import { NEXT_STAGE, PREV_STAGE, NEXT_LABEL, PREV_LABEL } from "./constants";
import { ordersData, type OrderStatus, type GlassesOrder } from ".";
import { localToApiStage, apiStageToLocal, getStage, customerName, errorMessage, normalizeOrder } from ".";

// للبيانات التجريبية فقط
function mockStatus(order: GlassesOrder): OrderStatus {
  if (["J-1047", "J-1046"].includes(order.id)) return "new";
  if (["J-1044", "J-1043"].includes(order.id)) return "lab";
  if (["J-1045"].includes(order.id)) return "quality";
  if (["J-1042", "J-1041"].includes(order.id)) return "ready";
  return "delivered";
}

const STATUS_BADGE: Record<OrderStatus, { label: string; dot: string }> = {
  new: { label: "طلب جديد", dot: "bg-indigo-500" },
  lab: { label: "في المعمل", dot: "bg-amber-500" },
  quality: { label: "الجودة والتركيب", dot: "bg-purple-500" },
  ready: { label: "جاهزة للتسليم", dot: "bg-emerald-500" },
  delivered: { label: "سُلِّمت", dot: "bg-slate-400" },
};

const CARD = "rounded-3xl bg-white shadow-[0_10px_40px_rgba(49,46,129,0.10)]";

// كروت المكونات الفرعية: بدون حدود، ظل خفيف، ومؤشر يد
const PAGE_STYLE = `
  .order-page :is(div, section, article)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]):not(:has(> input, > select)) {
    border: 0 !important;
    box-shadow: 0 10px 40px rgb(49 46 129 / 0.10) !important;
  }
  .order-page button:not(:disabled) { cursor: pointer; }
`;

function MetaItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-2xl bg-white/10 px-4 py-3">
      <dt className="text-xs text-indigo-200">{label}</dt>
      <dd className="mt-1 truncate text-sm font-bold">{children}</dd>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="w-full animate-pulse space-y-5 p-5" dir="rtl" aria-busy="true">
      <div className="h-52 rounded-[2rem] bg-slate-200" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="h-72 rounded-3xl bg-slate-100" />
        <div className="h-72 rounded-3xl bg-slate-100 lg:col-span-2" />
      </div>
    </div>
  );
}

function StateCard({ icon, title, message, actionLabel, onAction }: {
  icon: React.ReactNode;
  title: string;
  message?: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-5" dir="rtl">
      <div className={cn(CARD, "w-full max-w-sm px-8 py-10 text-center")}>
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">{icon}</div>
        <h2 className="text-base font-bold text-slate-800">{title}</h2>
        {message && <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{message}</p>}
        <button type="button" onClick={onAction} className="mt-6 cursor-pointer rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-700">
          {actionLabel}
        </button>
      </div>
    </div>
  );
}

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
  const baseStatus: OrderStatus = liveStatus ?? (liveOrder ? "new" : order ? mockStatus(order) : "new");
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
      { onSuccess: () => void settle(), onError: () => setOverride(before) },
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

  if (orderQuery.isError) {
    return (
      <StateCard
        icon={<AlertCircle className="h-7 w-7 text-rose-500" />}
        title="حدث خطأ في تحميل الطلب"
        message={errorMessage(orderQuery.error)}
        actionLabel="إعادة المحاولة"
        onAction={() => void orderQuery.refetch()}
      />
    );
  }

  if (orderQuery.isLoading && !order) return <PageSkeleton />;

  if (!order) {
    return (
      <StateCard
        icon={<SearchX className="h-7 w-7 text-slate-400" />}
        title="الطلب غير موجود"
        message="ربما تم حذفه أو أن الرابط غير صحيح."
        actionLabel="العودة للطلبات"
        onAction={() => navigate("/orders")}
      />
    );
  }

  const prevSt = PREV_STAGE[status];
  const nextSt = NEXT_STAGE[status];
  const isBusy = updateStage.isPending;

  return (
    <div className="order-page min-h-full w-full bg-white p-4 text-right sm:p-6" dir="rtl">
      <style>{PAGE_STYLE}</style>

      <div className="space-y-5">
        <nav aria-label="مسار التنقل" className="flex items-center gap-1.5 text-xs text-slate-400">
          <Link to="/orders" className="font-medium transition hover:text-indigo-600">طلبات النظارات</Link>
          <ChevronLeft className="h-3 w-3 shrink-0" aria-hidden="true" />
          <bdi className="font-semibold text-slate-600">{order.id}</bdi>
        </nav>

        {updateStage.isError && (
          <div role="alert" className="flex items-start justify-between gap-3 rounded-2xl bg-rose-50 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-rose-700">تعذّر تحديث مرحلة الطلب</p>
              <p className="mt-0.5 text-xs text-rose-600">{errorMessage(updateStage.error)}</p>
            </div>
            <button type="button" onClick={() => updateStage.reset()} className="text-rose-500" aria-label="إغلاق">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div>
          <header className="relative overflow-hidden rounded-[2rem] bg-gradient-to-bl from-indigo-600 via-indigo-900 to-slate-950 px-6 pb-20 pt-7 text-white sm:px-9">
            <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                  <Glasses className="h-8 w-8" aria-hidden />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-3xl font-extrabold">طلب <bdi>{order.id}</bdi></h1>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-800">
                      <span className={cn("h-2 w-2 rounded-full", STATUS_BADGE[status].dot)} />
                      {STATUS_BADGE[status].label}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-indigo-200">
                    العميل: <span className="font-bold text-white">{customerName(order.customer)}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {nextSt && (
                  <button
                    type="button"
                    onClick={() => (nextSt === "delivered" ? setShowDeliver(true) : handleStageChange(nextSt))}
                    disabled={isBusy}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60",
                      nextSt === "delivered" ? "bg-emerald-500 text-white hover:bg-emerald-400" : "bg-white text-indigo-700 hover:bg-indigo-50",
                    )}
                  >
                    {isBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {nextSt === "delivered" ? NEXT_LABEL[status] : `نقل إلى: ${NEXT_LABEL[status]}`}
                    {!isBusy && <ChevronLeft className="h-4 w-4" aria-hidden="true" />}
                  </button>
                )}
                {prevSt && (
                  <button
                    type="button"
                    onClick={() => handleStageChange(prevSt)}
                    disabled={isBusy}
                    className="flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-semibold ring-1 ring-white/20 transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    {PREV_LABEL[status]}
                  </button>
                )}
              </div>
            </div>

            <dl className="relative mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {order.createdDate && <MetaItem label="تاريخ الإنشاء"><bdi>{order.createdDate}</bdi></MetaItem>}
              {order.invoiceRef && <MetaItem label="رقم الفاتورة"><bdi>{order.invoiceRef}</bdi></MetaItem>}
              {order.branch && <MetaItem label="الفرع">{order.branch}</MetaItem>}
              {order.lab && <MetaItem label="المعمل">{order.lab}</MetaItem>}
            </dl>
          </header>

          {/* مقفول بعد التسليم حتى لا يُلغى التسليم بالخطأ */}
          <div className={cn(CARD, "relative mx-3 -mt-12 px-4 py-5 sm:mx-6")}>
            <Stepper status={status} onStep={handleStageChange} disabled={status === "delivered" || isBusy} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="flex flex-col gap-5">
            <CustomerCard order={order} onMessage={() => setShowMessage(true)} />
            <BillingCard order={order} status={status} onOpenDeliver={() => setShowDeliver(true)} />
          </div>
          <div className="flex flex-col gap-5 lg:col-span-2">
            <RxTable order={order} />
            <SpecsCard order={order} />
            <OrderLog order={order} status={status} />
          </div>
        </div>
      </div>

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