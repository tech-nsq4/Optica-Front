import { useState } from "react";
import type { CartItem } from "../types";
import type { POSProduct } from "@/admin/services/pos.service";

export function usePOSCart() {
  const [cart, setCart] = useState<CartItem[]>([]);

  function addToCart(product: POSProduct) {
    setCart(prev => {
      const ex = prev.find(i => i.product.id === product.id);
      if (ex) return prev.map(i => (i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { product, qty: 1 }];
    });
  }

  function decreaseFromCart(id: number) {
    setCart(prev =>
      prev.flatMap(i => (i.product.id !== id ? [i] : i.qty > 1 ? [{ ...i, qty: i.qty - 1 }] : []))
    );
  }

  function removeFromCart(id: number) {
    setCart(prev => prev.filter(i => i.product.id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  function restoreCart(items: CartItem[]) {
    setCart(items);
  }

  return {
    cart,
    addToCart,
    decreaseFromCart,
    removeFromCart,
    clearCart,
    restoreCart,
  };
}
