import { useMemo } from "react";
import type { CartItem } from "../../../types";
import { TAX_OPTIONS, PAY_METHODS } from "../helpers/constants";
import { toHalalas, isMedicalLens } from "../helpers/utils";

interface CalculationsParams {
  cart: CartItem[];
  taxKey: string;
  discountStr: string;
  insuranceStr: string;
  distribution: "customer" | "insurance_full" | "shared";
  madeToOrder: boolean;
  depositPct: 25 | 50 | 75 | 100;
  split: boolean;
  splitAmts: Record<string, string>;
  method: string;
}

export function useInvoiceCalculations(params: CalculationsParams) {
  const {
    cart,
    taxKey,
    discountStr,
    insuranceStr,
    distribution,
    madeToOrder,
    depositPct,
    split,
    splitAmts,
    method,
  } = params;

  const calculations = useMemo(() => {
    const taxRate = TAX_OPTIONS.find(t => t.key === taxKey)?.rate ?? 0.15;
    const subtotal = cart.reduce((a, i) => a + i.product.price * i.qty, 0);
    const discount = Math.min(toHalalas(discountStr), subtotal);
    const afterDiscount = Math.max(subtotal - discount, 0);
    const tax = Math.round(afterDiscount * taxRate);
    const total = afterDiscount + tax;
    
    const insurance =
      distribution === "insurance_full"
        ? total
        : distribution === "shared"
        ? Math.min(toHalalas(insuranceStr), total)
        : 0;

    const isEmpty = cart.length === 0;
    const hasMedicalLenses = cart.some(i => isMedicalLens(i.product));
    const needsLab = madeToOrder || hasMedicalLenses;
    const amountAfterInsurance = Math.max(total - insurance, 0);
    const customerPays = needsLab
      ? Math.round(amountAfterInsurance * (depositPct / 100))
      : amountAfterInsurance;

    const splitSum = PAY_METHODS.reduce((a, m) => a + toHalalas(splitAmts[m.key]), 0);
    const splitOk = !split || splitSum === customerPays;
    
    const nonCash = split
      ? PAY_METHODS.some(m => m.key !== "cash" && toHalalas(splitAmts[m.key]) > 0)
      : method !== "cash";

    return {
      taxRate,
      subtotal,
      discount,
      afterDiscount,
      tax,
      total,
      insurance,
      isEmpty,
      hasMedicalLenses,
      needsLab,
      amountAfterInsurance,
      customerPays,
      splitSum,
      splitOk,
      nonCash,
    };
  }, [
    cart,
    taxKey,
    discountStr,
    insuranceStr,
    distribution,
    madeToOrder,
    depositPct,
    split,
    splitAmts,
    method,
  ]);

  return calculations;
}
