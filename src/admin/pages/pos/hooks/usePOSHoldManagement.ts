import { useState } from "react";
import { useCreateHold } from "@/admin/hooks/usePOS";
import type { CartItem } from "../types";

export function usePOSHoldManagement(branchId: number, cart: CartItem[], clearCart: () => void) {
  const [showHoldModal, setShowHoldModal] = useState(false);
  const [holdLabel, setHoldLabel] = useState("");
  const createHold = useCreateHold();

  function handleHold() {
    if (cart.length === 0) return;
    setShowHoldModal(true);
    setHoldLabel(`سلة ${new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}`);
  }

  function saveHold() {
    if (!holdLabel.trim() || cart.length === 0 || createHold.isPending) return;
    
    createHold.mutate(
      {
        branch_id: branchId,
        label: holdLabel.trim(),
        payload: {
          customer_id: null,
          lines: cart.map(i => ({ product_id: i.product.id, qty: i.qty })),
          discount: 0,
          insurance_share: 0,
        },
      },
      {
        onSuccess: () => {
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
