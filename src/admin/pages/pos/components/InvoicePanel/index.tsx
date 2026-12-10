import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateSale, usePOSLabs } from "@/admin/hooks/usePOS";
import type { POSProduct } from "@/admin/services/pos.service";
import type { CartItem } from "../../types";
import {
  useInvoiceState,
  useCustomerManagement,
  useInvoiceCalculations,
  usePrescriptionAutoSelect,
} from "./hooks";
import { buildPayments, buildLabOrder } from "./helpers";
import { InvoicePanelHeader } from "./InvoicePanelHeader";
import { InvoiceTypeSection } from "./InvoiceTypeSection";
import { CustomerSection } from "./CustomerSection";
import { PrescriptionSection } from "./PrescriptionSection";
import { LabOrderSection } from "./LabOrderSection";
import { CartItemsList } from "./CartItemsList";
import { FinancialSection } from "./FinancialSection";
import { TotalsSection } from "./TotalsSection";
import { PaymentSection } from "./PaymentSection";
import { SubmitSection } from "./SubmitSection";
import { QuickCustomerModal } from "./QuickCustomerModal";
import { SuccessModal } from "./SuccessModal";

interface Props {
  cart: CartItem[];
  branchId: number;
  onRemove: (id: number) => void;
  onAdd: (p: POSProduct) => void;
  onDecrease: (id: number) => void;
  onClearCart: () => void;
  onHold: () => void;
}

export function InvoicePanel({ cart, branchId, onRemove, onAdd, onDecrease, onClearCart, onHold }: Props) {
  const qc = useQueryClient();
  const state = useInvoiceState();
  const createSale = useCreateSale();

  // Customer management
  const customer = useCustomerManagement();

  // Labs data
  const { data: labsData } = usePOSLabs();
  const labs = labsData?.data.labs ?? [];

  // Auto-select prescription
  usePrescriptionAutoSelect(
    customer.customerPrescriptions,
    state.prescriptionId,
    state.setPrescriptionId,
    customer.customerId
  );

  // Reset financial state on empty cart
  useEffect(() => {
    if (cart.length === 0) {
      state.resetOnEmptyCart();
    }
  }, [cart.length]);

  // Calculations
  const calc = useInvoiceCalculations({
    cart,
    taxKey: state.taxKey,
    discountStr: state.discountStr,
    insuranceStr: state.insuranceStr,
    distribution: state.distribution,
    madeToOrder: state.madeToOrder,
    depositPct: state.depositPct,
    split: state.split,
    splitAmts: state.splitAmts,
    method: state.method,
  });

  // Validation
  const labOrderMissing = calc.needsLab && (!state.labId || !state.dueDate || !state.prescriptionId);
  const missingInfo = (calc.needsLab && !customer.customerId) || labOrderMissing;
  const b2bMissing = state.invoiceType === "b2b" && !customer.customerId;
  const disabled = cart.length === 0 || missingInfo || b2bMissing || !calc.splitOk || createSale.isPending;

  function toggleCoating(c: string) {
    state.setCoatings(p => (p.includes(c) ? p.filter(x => x !== c) : [...p, c]));
  }

  function submit() {
    if (disabled) return;

    const order = buildLabOrder(
      calc.needsLab,
      state.labId,
      state.dueDate,
      state.depositPct,
      state.lensType,
      state.coatings,
      state.tint,
      state.pdR,
      state.pdL,
      state.segR,
      state.segL,
      state.frameSource,
      state.labNote
    );

    const payload = {
      branch_id: branchId,
      customer_id: customer.customerId,
      prescription_id: state.prescriptionId,
      invoice_type: state.invoiceType,
      lines: cart.map(i => ({ product_id: i.product.id, qty: i.qty })),
      discount: calc.discount,
      insurance_share: calc.insurance,
      tax_treatment: state.taxKey,
      payments: buildPayments(state.split, state.method, state.splitAmts, state.reference, calc.customerPays),
      order,
      idempotency_key: state.idempotencyKey.current,
    };

    createSale.mutate(payload, {
      onSuccess: (data: any) => {
        state.setInvoice(data?.data?.invoice ?? { number: "—" });
      },
    });
  }

  function reset() {
    state.reset();
    onClearCart();
  }

  return (
    <>
      <div dir="rtl" className="flex flex-col rounded-xl border border-slate-200 bg-white text-right">
        <InvoicePanelHeader cart={cart} onHold={onHold} />

        {/* Form sections */}
        <div className="space-y-3 px-4 py-3">
          <InvoiceTypeSection invoiceType={state.invoiceType} setInvoiceType={state.setInvoiceType} />

          <CustomerSection
            customers={customer.customers}
            selectedCustomer={customer.selectedCustomer}
            onSelectCustomer={c => {
              customer.setSelectedCustomer(c);
              if (!c?.insurance?.is_active) state.setDistribution("customer");
            }}
            onShowQuick={() => customer.setShowQuick(true)}
            needsCustomer={calc.needsLab || state.invoiceType === "b2b"}
            hasInsurance={customer.hasInsurance}
          />

          <PrescriptionSection
            customerId={customer.customerId}
            prescriptionId={state.prescriptionId}
            setPrescriptionId={state.setPrescriptionId}
            prescriptions={customer.customerPrescriptions}
            needsPrescription={calc.needsLab}
          />

          <LabOrderSection
            madeToOrder={state.madeToOrder}
            setMadeToOrder={state.setMadeToOrder}
            labs={labs}
            labId={state.labId}
            setLabId={state.setLabId}
            dueDate={state.dueDate}
            setDueDate={state.setDueDate}
            depositPct={state.depositPct}
            setDepositPct={state.setDepositPct}
            lensType={state.lensType}
            setLensType={state.setLensType}
            coatings={state.coatings}
            toggleCoating={toggleCoating}
            tint={state.tint}
            setTint={state.setTint}
            pdR={state.pdR}
            setPdR={state.setPdR}
            pdL={state.pdL}
            setPdL={state.setPdL}
            segR={state.segR}
            setSegR={state.setSegR}
            segL={state.segL}
            setSegL={state.setSegL}
            frameSource={state.frameSource}
            setFrameSource={state.setFrameSource}
            labNote={state.labNote}
            setLabNote={state.setLabNote}
            needsLab={calc.needsLab}
          />
        </div>

        {/* Cart items */}
        <div className="border-t border-dashed border-slate-200 px-4 py-3">
          <CartItemsList cart={cart} onRemove={onRemove} onAdd={onAdd} onDecrease={onDecrease} />
        </div>

        {/* Financial */}
        <div className="border-t border-dashed border-slate-200 px-4 py-3">
          <FinancialSection
            distribution={state.distribution}
            setDistribution={state.setDistribution}
            hasInsurance={customer.hasInsurance}
            isEmpty={calc.isEmpty}
            insuranceStr={state.insuranceStr}
            setInsuranceStr={state.setInsuranceStr}
            discountStr={state.discountStr}
            setDiscountStr={state.setDiscountStr}
            taxKey={state.taxKey}
            setTaxKey={state.setTaxKey}
            totalInHalalas={calc.total}
          />
        </div>

        {/* Totals */}
        <TotalsSection
          afterDiscount={calc.afterDiscount}
          discount={calc.discount}
          tax={calc.tax}
          taxRate={calc.taxRate}
          total={calc.total}
          insurance={calc.insurance}
          customerPays={calc.customerPays}
        />

        {/* Payment */}
        <PaymentSection
          split={state.split}
          setSplit={state.setSplit}
          method={state.method}
          setMethod={state.setMethod}
          splitAmts={state.splitAmts}
          setSplitAmts={state.setSplitAmts}
          reference={state.reference}
          setReference={state.setReference}
          customerPays={calc.customerPays}
          splitOk={calc.splitOk}
          nonCash={calc.nonCash}
        />

        {/* Submit */}
        <SubmitSection
          disabled={disabled}
          isPending={createSale.isPending}
          isError={createSale.isError}
          error={createSale.error}
          onSubmit={submit}
          missingInfo={missingInfo}
          b2bMissing={b2bMissing}
          labOrderMissing={labOrderMissing}
        />
      </div>

      {customer.showQuick && (
        <QuickCustomerModal
          onClose={() => customer.setShowQuick(false)}
          onCreated={c => {
            customer.setSelectedCustomer({ ...c, is_business: false, insurance: null, has_prescription: false });
            state.setDistribution("customer");
            qc.invalidateQueries({ queryKey: ["pos", "customers"] });
          }}
        />
      )}

      {state.invoice && <SuccessModal invoice={state.invoice} onReset={reset} />}
    </>
  );
}
