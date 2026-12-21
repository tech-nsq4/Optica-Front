import { useState, useRef } from "react";
import type { InvoiceType, Distribution, PayKey } from "../helpers/constants";

export function useInvoiceState() {
  const idempotencyKey = useRef<string>(crypto.randomUUID());
  
  // Basic invoice state
  const [invoiceType, setInvoiceType] = useState<InvoiceType>("b2c");
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [prescriptionId, setPrescriptionId] = useState<number | null>(null);
  
  // Lab order state
  const [madeToOrder, setMadeToOrder] = useState(false);
  const [labId, setLabId] = useState<number | null>(null);
  const [dueDate, setDueDate] = useState("");
  const [depositPct, setDepositPct] = useState<25 | 50 | 75 | 100>(50);
  const [lensType, setLensType] = useState("أحادية الرؤية");
  const [coatings, setCoatings] = useState<string[]>([]);
  const [tint, setTint] = useState("");
  const [pdR, setPdR] = useState("");
  const [pdL, setPdL] = useState("");
  const [segR, setSegR] = useState("");
  const [segL, setSegL] = useState("");
  const [frameSource, setFrameSource] = useState<"shop" | "customer">("shop");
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
  
  function reset() {
    setInvoice(null);
    idempotencyKey.current = crypto.randomUUID();
    setMadeToOrder(false);
    setLabId(null);
    setDueDate("");
    setDepositPct(50);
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
    lensType,
    setLensType,
    coatings,
    setCoatings,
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
