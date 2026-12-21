import { useState, useMemo } from "react";
import type { ReturnLine } from "@/admin/services/invoices.service";

export interface LineState {
  selected: boolean;
  qty: number;
  refundMethod: string; // "stock" | "discard"
}

export const RETURN_REASONS = [
  "عيب في المنتج",
  "خطأ في الوصفة الطبية",
  "لا يناسب العميل",
  "طلب خاطئ",
  "تلف عند الاستلام",
  "أخرى",
];

export const REFUND_METHODS = [
  "نفس طريقة الدفع",
  "نقد",
  "رصيد في حساب العميل",
  "تحويل بنكي",
];

export function useInvoiceReturnForm(_lines: ReturnLine[]) {
  const [lineStates, setLineStates] = useState<Record<number, LineState>>({});
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [refundMethod, setRefundMethod] = useState(REFUND_METHODS[0]);

  function getLineState(lineId: number, remaining: number): LineState {
    return (
      lineStates[lineId] ?? {
        selected: false,
        qty: remaining > 0 ? 1 : 0,
        refundMethod: "stock",
      }
    );
  }

  function setSelected(lineId: number, remaining: number, val: boolean) {
    setLineStates(prev => ({
      ...prev,
      [lineId]: { ...getLineState(lineId, remaining), selected: val },
    }));
  }

  function setQty(lineId: number, remaining: number, val: number) {
    setLineStates(prev => ({
      ...prev,
      [lineId]: { ...getLineState(lineId, remaining), qty: val },
    }));
  }

  function setLineRefundMethod(lineId: number, remaining: number, val: string) {
    setLineStates(prev => ({
      ...prev,
      [lineId]: { ...getLineState(lineId, remaining), refundMethod: val },
    }));
  }

  return {
    lineStates,
    reason,
    note,
    refundMethod,
    setReason,
    setNote,
    setRefundMethod,
    getLineState,
    setSelected,
    setQty,
    setLineRefundMethod,
  };
}

export function useReturnCalculations(
  lines: ReturnLine[],
  lineStates: Record<number, LineState>,
  getLineState: (lineId: number, remaining: number) => LineState,
  invoice: any,
  ctx: any
) {
  const { creditTaxable, creditVat, creditTotal } = useMemo(() => {
    let taxable = 0,
      vat = 0,
      total = 0;
    lines.forEach(line => {
      const st = getLineState(line.invoice_line_id, line.remaining_qty);
      if (!st.selected || st.qty === 0) return;
      taxable += line.unit_taxable * st.qty;
      vat += line.unit_vat * st.qty;
      total += line.unit_total * st.qty;
    });
    return { creditTaxable: taxable, creditVat: vat, creditTotal: total };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineStates, lines]);

  const insuranceShare = ctx?.insurance_share ?? 0;
  const alreadyRefunded = ctx?.already_refunded ?? 0;
  const paidByCustomer = ctx?.paid ?? 0;
  const requiresApproval = ctx?.requires_approval_above ?? 0;

  // Insurance portion of credit (proportional)
  const insuranceCredit =
    invoice && invoice.total > 0
      ? Math.round((creditTotal / invoice.total) * insuranceShare)
      : 0;

  const customerCredit = creditTotal - insuranceCredit;
  const afterBalance = paidByCustomer - alreadyRefunded - customerCredit;
  const needsApproval = requiresApproval > 0 && creditTotal > requiresApproval;

  const hasSelection = lines.some(l => {
    const st = getLineState(l.invoice_line_id, l.remaining_qty);
    return st.selected && st.qty > 0;
  });

  return {
    creditTaxable,
    creditVat,
    creditTotal,
    insuranceShare,
    insuranceCredit,
    customerCredit,
    afterBalance,
    needsApproval,
    hasSelection,
    paidByCustomer,
    alreadyRefunded,
    requiresApproval,
  };
}
