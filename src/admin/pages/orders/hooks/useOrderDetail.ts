import { useState } from "react";
import {
  useOrder,
  useUpdateOrderStage,
  useNotifyOrder,
  useDeliverOrder,
} from "@/admin/hooks/useOrders";
import type {
  NotifyPayload,
  DeliverPayload,
} from "@/admin/services/orders.service";
import type { OrderStatus, GlassesOrder } from "../types";
import { ordersData } from "../data/ordersMock";
import { apiStageToLocal, localToApiStage, getStage } from "../utils/stage";
import { normalizeOrder } from "../utils/normalizeOrder";
import { errorMessage } from "../utils/format";

function mockStatus(order: GlassesOrder): OrderStatus {
  if (["J-1047", "J-1046"].includes(order.id)) return "new";
  if (["J-1044", "J-1043"].includes(order.id)) return "lab";
  if (["J-1045"].includes(order.id)) return "quality";
  if (["J-1042", "J-1041"].includes(order.id)) return "ready";
  return "delivered";
}

export function useOrderDetail(id: string | undefined) {
  const orderQuery = useOrder(id);
  const updateStage = useUpdateOrderStage();
  const notifyMut = useNotifyOrder();
  const deliverMut = useDeliverOrder();

  const rawLive = orderQuery.data?.data?.order as GlassesOrder | undefined;
  const liveOrder = rawLive ? normalizeOrder(rawLive) : undefined;
  const mockOrder = id ? ordersData.find((o) => o.id === id) : undefined;
  const order = liveOrder ?? mockOrder;

  const [override, setOverride] = useState<{ id: string; status: OrderStatus } | null>(
    null
  );
  const [showMessage, setShowMessage] = useState(false);
  const [showDeliver, setShowDeliver] = useState(false);

  const liveStatus = apiStageToLocal(getStage(liveOrder));
  const baseStatus: OrderStatus =
    liveStatus ?? (liveOrder ? "new" : order ? mockStatus(order) : "new");
  const status: OrderStatus =
    override && override.id === id ? override.status : baseStatus;

  function settle() {
    void orderQuery.refetch().then((res) => {
      if (apiStageToLocal(getStage(res.data?.data?.order))) setOverride(null);
    });
  }

  function handleStageChange(next: OrderStatus) {
    if (!id || next === status) return;
    if (next === "delivered") {
      if (status === "ready") setShowDeliver(true);
      return;
    }
    const before = override;
    setOverride({ id, status: next });
    updateStage.mutate(
      { orderId: id, payload: { stage: localToApiStage(next) as never } },
      {
        onSuccess: settle,
        onError: () => setOverride(before),
      }
    );
  }

  function handleNotify(payload: NotifyPayload) {
    if (!id) return;
    notifyMut.mutate(
      { orderId: id, payload },
      {
        onSuccess: () => {
          notifyMut.reset();
          setShowMessage(false);
        },
      }
    );
  }

  function handleDeliver(payload: DeliverPayload) {
    if (!id) return;
    deliverMut.mutate(
      { orderId: id, payload },
      {
        onSuccess: () => {
          setOverride({ id, status: "delivered" });
          deliverMut.reset();
          setShowDeliver(false);
          settle();
        },
      }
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

  return {
    // Data
    order,
    status,
    orderQuery,
    
    // Stage update
    updateStage,
    handleStageChange,
    
    // Message modal
    showMessage,
    setShowMessage,
    closeMessage,
    notifyMut,
    handleNotify,
    notifyError: notifyMut.isError ? errorMessage(notifyMut.error) : null,
    
    // Deliver modal
    showDeliver,
    setShowDeliver,
    closeDeliver,
    deliverMut,
    handleDeliver,
    deliverError: deliverMut.isError ? errorMessage(deliverMut.error) : null,
  };
}
