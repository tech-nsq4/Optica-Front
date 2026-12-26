import { useState, useRef } from "react";
import type { DepositPct, FrameSource, LabOrderFormSnapshot } from "@/admin/services/pos.service";
import type { InvoiceType, Distribution, PayKey } from "../helpers/constants";
import { emptyLabOrderSnapshot } from "../helpers";

export function useInvoiceState() {
  const idempotencyKey = useRef<string>(crypto.randomUUID());

  // Basic invoice state
  const [invoiceType, setInvoiceType] = useState<InvoiceType>("b2c");
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [prescriptionId, setPrescriptionId] = useState<number | null>(null);

  // Lab order state — القيم هنا زي ما هي في الفورم، والتحويل للـ API في buildLabOrder
  const [madeToOrder, setMadeToOrder] = useState(false);
  const [labId, setLabId] = useState<number | null>(null);
  const [dueDate, setDueDate] = useState("");
  const [depositPct, setDepositPct] = useState<DepositPct>(50);
  const [lensTypeId, setLensTypeId] = useState<number | null>(null);
  const [coatingIds, setCoatingIds] = useState<number[]>([]);
  const [tint, setTint] = useState("");
  const [pdR, setPdR] = useState("");
  const [pdL, setPdL] = useState("");
  const [segR, setSegR] = useState("");
  const [segL, setSegL] = useState("");
  const [frameSource, setFrameSource] = useState<FrameSource>("store");
  const [labNote, setLabNote] = useState("");

  // Financial state
  const [distribution, setDistribution] = useState<Distribution>("customer");
  const [discountStr, setDiscountStr] = useState("0");
  const [insuranceStr, setInsuranceStr] = useState("0");
  const [taxKey, setTaxKey] = useState("standard_rated");

  // Payment state
  const [split, setSplit] = useState(false);
  const [method, setMethod] = useState<PayKey>("cash");
  const [splitAmts, setSplitAmts] = useState<Record<PayKey, string>>({
    cash: "0",
    mada: "0",
    transfer: "0",
    tamara: "0",
    tabby: "0",
  });
  const [reference, setReference] = useState("");

  // Result state
  const [invoice, setInvoice] = useState<any | null>(null);

  function applyLabSnapshot(draft: LabOrderFormSnapshot | null | undefined) {
    if (!draft) return;
    setMadeToOrder(draft.made_to_order);
    setPrescriptionId(draft.prescription_id ?? null);
    setLabId(draft.lab_id ?? null);
    setDueDate(draft.due_at ?? "");
    setDepositPct(draft.deposit_pct ?? 50);
    setLensTypeId(draft.lens_type_id ?? null);
    setCoatingIds(Array.isArray(draft.coating_ids) ? draft.coating_ids : []);
    setTint(draft.tint ?? "");
    setPdR(draft.pd_right ?? "");
    setPdL(draft.pd_left ?? "");
    setSegR(draft.seg_height_right ?? "");
    setSegL(draft.seg_height_left ?? "");
    setFrameSource(draft.frame_source === "customer" ? "customer" : "store");
    setLabNote(draft.lab_note ?? "");
  }

  function resetLabOrder() {
    applyLabSnapshot(emptyLabOrderSnapshot());
  }

  function reset() {
    setInvoice(null);
    idempotencyKey.current = crypto.randomUUID();
    resetLabOrder();
    setDiscountStr("0");
    setInsuranceStr("0");
    setDistribution("customer");
    setSplit(false);
    setReference("");
    setPrescriptionId(null);
    setSplitAmts({ cash: "0", mada: "0", transfer: "0", tamara: "0", tabby: "0" });
  }

  function resetOnEmptyCart() {
    setDiscountStr("0");
    setInsuranceStr("0");
    setDistribution("customer");
    setSplit(false);
    setReference("");
    setSplitAmts({ cash: "0", mada: "0", transfer: "0", tamara: "0", tabby: "0" });
  }

  /** لقطة الفورم الحالية — بتتحفظ في السلة المعلّقة وبترجع عند الاسترجاع */
  function labSnapshot(): LabOrderFormSnapshot {
    return {
      made_to_order: madeToOrder,
      prescription_id: prescriptionId,
      lab_id: labId,
      due_at: dueDate,
      deposit_pct: depositPct,
      lens_type_id: lensTypeId,
      coating_ids: coatingIds,
      tint,
      pd_right: pdR,
      pd_left: pdL,
      seg_height_right: segR,
      seg_height_left: segL,
      frame_source: frameSource,
      lab_note: labNote,
    };
  }

  return {
    idempotencyKey,
    invoiceType,
    setInvoiceType,
    selectedCustomerId,
    setSelectedCustomerId,
    prescriptionId,
    setPrescriptionId,
    madeToOrder,
    setMadeToOrder,
    labId,
    setLabId,
    dueDate,
    setDueDate,
    depositPct,
    setDepositPct,
    lensTypeId,
    setLensTypeId,
    coatingIds,
    setCoatingIds,
    tint,
    setTint,
    pdR,
    setPdR,
    pdL,
    setPdL,
    segR,
    setSegR,
    segL,
    setSegL,
    frameSource,
    setFrameSource,
    labNote,
    setLabNote,
    applyLabSnapshot,
    labSnapshot,
    distribution,
    setDistribution,
    discountStr,
    setDiscountStr,
    insuranceStr,
    setInsuranceStr,
    taxKey,
    setTaxKey,
    split,
    setSplit,
    method,
    setMethod,
    splitAmts,
    setSplitAmts,
    reference,
    setReference,
    invoice,
    setInvoice,
    reset,
    resetOnEmptyCart,
  };
}
