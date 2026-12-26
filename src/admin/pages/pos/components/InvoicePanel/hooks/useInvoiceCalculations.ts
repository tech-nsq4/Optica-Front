import { useMemo } from "react";
import { isOnOrAfterToday } from "@/shared/utils/date";
import type { CartItem } from "../../../types";
import type { POSCustomer, DepositPct } from "@/admin/services/pos.service";
import { TAX_OPTIONS, PAY_METHODS } from "../helpers/constants";
import { toHalalas, isMedicalLens } from "../helpers/utils";

interface CalculationsParams {
  cart: CartItem[];
  taxKey: string;
  discountStr: string;
  insuranceStr: string;
  distribution: "customer" | "insurance_full" | "shared";
  madeToOrder: boolean;
  depositPct: DepositPct;
  split: boolean;
  splitAmts: Record<string, string>;
  method: string;
  customer: POSCustomer | null;
}

/**
 * تحقق إذا كانت الوثيقة منتهية
 */
function isInsuranceExpired(expiryDate: string | null | undefined): boolean {
  if (!expiryDate) return true;
  return !isOnOrAfterToday(expiryDate);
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
    customer,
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
    // العربون: 100% = كامل المستحق، غير كده ceil عشان المجموع يطابق المتوقع على السيرفر
    const customerPays = needsLab
      ? depositPct === 100
        ? amountAfterInsurance
        : Math.ceil((amountAfterInsurance * depositPct) / 100)
      : amountAfterInsurance;

    const splitSum = PAY_METHODS.reduce((a, m) => a + toHalalas(splitAmts[m.key]), 0);
    const splitOk = !split || splitSum === customerPays;
    
    const nonCash = split
      ? PAY_METHODS.some(m => m.key !== "cash" && toHalalas(splitAmts[m.key]) > 0)
      : method !== "cash";

    // ─── Insurance Validation ────────────────────────────────────────────────
    const hasInsuranceData = !!customer?.insurance;
    const isInsuranceActive = customer?.insurance?.is_active ?? false;
    const insuranceExpired = isInsuranceExpired(customer?.insurance?.expiry_date);
    
    // السقف المتبقي (optical_cap - used_this_year)
    const opticalCap = customer?.insurance?.ceiling ?? 0;
    const usedThisYear = customer?.insurance?.used_this_year ?? 0;
    const remainingCap = Math.max(opticalCap - usedThisYear, 0);

    // التحقق من صحة حصة التأمين
    const insuranceExceedsCap = insurance > remainingCap;
    const needsCustomerForInsurance = distribution !== "customer" && !customer?.id;
    
    const insuranceError = 
      distribution !== "customer" && (
        needsCustomerForInsurance ||
        !hasInsuranceData ||
        !isInsuranceActive ||
        insuranceExpired ||
        insuranceExceedsCap
      );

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
      // Insurance validation
      hasInsuranceData,
      isInsuranceActive,
      insuranceExpired,
      opticalCap,
      usedThisYear,
      remainingCap,
      insuranceExceedsCap,
      needsCustomerForInsurance,
      insuranceError,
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
    customer,
  ]);

  return calculations;
}
