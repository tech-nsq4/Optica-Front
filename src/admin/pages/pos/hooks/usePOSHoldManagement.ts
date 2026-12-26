import { useRef, useState } from "react";
import { useCreateHold } from "@/admin/hooks/usePOS";
import type { LabOrderFormSnapshot } from "@/admin/services/pos.service";
import type { CartItem } from "../types";

export interface HoldSnapshot {
  customerId: number | null;
  discount: number;
  insuranceShare: number;
  order: LabOrderFormSnapshot;
  salespersonId: number | null;
}

export function usePOSHoldManagement(
  branchId: number,
  cart: CartItem[],
  clearCart: () => void
) {
  const [showHoldModal, setShowHoldModal] = useState(false);
  const [holdLabel, setHoldLabel] = useState("");
  const createHold = useCreateHold();

  // آخر لقطة فورم وصلت من لوحة الفاتورة وقت الضغط على «تعليق»
  const snapshotRef = useRef<HoldSnapshot | null>(null);

  function handleHold(snapshot: HoldSnapshot) {
    if (cart.length === 0) return;
    snapshotRef.current = snapshot;
    setShowHoldModal(true);
    setHoldLabel(`سلة ${new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Riyadh" })}`);
  }

  function saveHold() {
    if (!holdLabel.trim() || cart.length === 0 || createHold.isPending) return;

    const snap = snapshotRef.current;
    createHold.mutate(
      {
        branch_id: branchId,
        label: holdLabel.trim(),
        payload: {
          customer_id: snap?.customerId ?? null,
          lines: cart.map(i => ({ product_id: i.product.id, qty: i.qty })),
          discount: snap?.discount ?? 0,
          insurance_share: snap?.insuranceShare ?? 0,
          salesperson_id: snap?.salespersonId ?? null,
          // قيم فورم طلب التصنيع عشان ترجع عند استرجاع السلة
          order: snap?.order ?? null,
        },
      },
      {
        onSuccess: () => {
          snapshotRef.current = null;
          clearCart();
          setShowHoldModal(false);
          setHoldLabel("");
        },
      }
    );
  }

  function closeHoldModal() {
    setShowHoldModal(false);
  }

  return {
    showHoldModal,
    holdLabel,
    setHoldLabel,
    handleHold,
    saveHold,
    closeHoldModal,
    createHold,
  };
}
