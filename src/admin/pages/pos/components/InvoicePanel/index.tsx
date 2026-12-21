import { useEffect, useState } from "react";
import { cn } from "@/shared/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { UserRound, FlaskConical, Shield, Wallet } from "lucide-react";
import { useCreateSale, usePOSLabs } from "@/admin/hooks/usePOS";
import { insuranceService } from "@/admin/services/insurance";
import { useToast } from "@/shared/components/ToastContainer";
import { usePermissions } from "@/admin/hooks/usePermissions";
import type { EligibilityStatus } from "@/admin/services/insurance.types";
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
import { EligibilityResultModal } from "./EligibilityResultModal";

type TabKey = "customer" | "lab" | "ins" | "pay";

/** يشيل البوردرات من الحقول الداخلية (بدون تعديل inputCls) ويحط ظل ناعم بداله */
const FIELDS =
  "[&_select]:border-transparent [&_select]:bg-white [&_select]:shadow-[0_1px_2px_rgba(15,23,42,.06),0_4px_12px_-4px_rgba(15,23,42,.14)] " +
  "[&_textarea]:border-transparent [&_textarea]:bg-white [&_textarea]:shadow-[0_1px_2px_rgba(15,23,42,.06),0_4px_12px_-4px_rgba(15,23,42,.14)] " +
  "[&_input:not([type=checkbox])]:border-transparent [&_input:not([type=checkbox])]:bg-white [&_input:not([type=checkbox])]:shadow-[0_1px_2px_rgba(15,23,42,.06),0_4px_12px_-4px_rgba(15,23,42,.14)] " +
  "[&_button.border.w-full]:border-transparent [&_button.border.w-full]:shadow-[0_1px_2px_rgba(15,23,42,.06),0_4px_12px_-4px_rgba(15,23,42,.14)]";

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
  const toast = useToast();
  const permissions = usePermissions();

  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityResult, setEligibilityResult] = useState<{
    status: EligibilityStatus;
    requestId: string;
    policies: Array<{ label: string; reference: string }>;
  } | null>(null);
  const [showEligibilityModal, setShowEligibilityModal] = useState(false);

  const hasEligibilityPermission = permissions.includes("*") || permissions.includes("insurance.eligibility");

  const customer = useCustomerManagement();
  const { data: labsData } = usePOSLabs();
  const labs = labsData?.data.labs ?? [];

  usePrescriptionAutoSelect(
    customer.customerPrescriptions,
    state.prescriptionId,
    state.setPrescriptionId,
    customer.customerId
  );

  useEffect(() => {
    if (cart.length === 0) state.resetOnEmptyCart();
  }, [cart.length]);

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
    customer: customer.selectedCustomer,
  });

  // Validation
  const labOrderMissing = calc.needsLab && (!state.labId || !state.dueDate || !state.prescriptionId);
  const missingInfo = (calc.needsLab && !customer.customerId) || labOrderMissing;
  const b2bMissing = state.invoiceType === "b2b" && !customer.customerId;
  // السلة الفاضية كانت بتعدي من الفحص — اتضاف شرط cart.length
  const disabled =
    cart.length === 0 || missingInfo || b2bMissing || !calc.splitOk || calc.insuranceError || createSale.isPending;

  function toggleCoating(c: string) {
    state.setCoatings(p => (p.includes(c) ? p.filter(x => x !== c) : [...p, c]));
  }

  async function handleVerifyInsurance() {
    if (!customer.customerId) return toast.error("يجب اختيار عميل أولاً");
    if (!customer.selectedCustomer?.insurance?.insurer_id) return toast.error("العميل لا يملك بيانات تأمين");
    // لو الـ API مش بيرجّع الحقل أصلًا (undefined) نسيب الباك إند يتحقق بنفسه،
    // ونمنع من هنا بس لو الحقل راجع فاضي فعلًا.
    const nid = customer.selectedCustomer?.national_id;
    if (nid !== undefined && !nid?.trim()) return toast.error("يجب إدخال رقم الهوية للعميل أولاً");

    setEligibilityLoading(true);
    setEligibilityResult(null);
    try {
      const res = await insuranceService.checkCustomerEligibility(customer.customerId);
      const status = res.data?.eligibility?.status;
      const requestId = res.data?.eligibility?.request_id ?? "";
      const policies = res.data?.eligibility?.policies ?? [];

      if (!status) return toast.error("لم يتم العثور على نتيجة الأهلية");

      setEligibilityResult({ status, requestId, policies });
      setShowEligibilityModal(true);
      if (status === "eligible") toast.success("✓ الأهلية سارية");
      else if (status === "inactive") toast.error("الوثيقة غير نشطة");
      else if (status === "not_found") toast.error("لم يتم العثور على تغطية");
      else toast.info("الخدمة غير متاحة حالياً");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || "فشل التحقق من الأهلية");
    } finally {
      setEligibilityLoading(false);
    }
  }

  function submit() {
    if (disabled) return;

    const order = buildLabOrder(
      calc.needsLab, state.labId, state.dueDate, state.depositPct, state.lensType, state.coatings,
      state.tint, state.pdR, state.pdL, state.segR, state.segL, state.frameSource, state.labNote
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
      onSuccess: (data: any) => state.setInvoice(data?.data?.invoice ?? { number: "—" }),
    });
  }

  function reset() {
    state.reset();
    onClearCart();
  }

  const [tab, setTab] = useState<TabKey>("customer");

  const customerWarn = (calc.needsLab && (!customer.customerId || !state.prescriptionId)) || b2bMissing;
  const labWarn = calc.needsLab && (!state.labId || !state.dueDate);
  const TABS = [
    { k: "customer", label: "العميل", icon: UserRound, warn: customerWarn },
    { k: "lab", label: "المعمل", icon: FlaskConical, warn: labWarn },
    { k: "ins", label: "التأمين", icon: Shield, warn: calc.insuranceError },
    { k: "pay", label: "الدفع", icon: Wallet, warn: !calc.splitOk },
  ] as const;
  const pane = (k: TabKey) => (tab === k ? "block space-y-3" : "hidden");

  return (
    <>
      <div
        dir="rtl"
        className="flex h-[calc(100vh-7rem)] flex-col overflow-hidden rounded-3xl bg-white text-right shadow-[0_2px_6px_rgba(15,23,42,.04),0_24px_60px_-20px_rgba(15,23,42,.22)]"
      >
        <InvoicePanelHeader cart={cart} onHold={onHold} />

        {/* السلة */}
        <div className="shrink-0 px-4 pb-3">
          <div className="max-h-44 overflow-y-auto [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin]">
            <CartItemsList cart={cart} onRemove={onRemove} onAdd={onAdd} onDecrease={onDecrease} />
          </div>
        </div>

        {/* التابات */}
        <div className="mx-4 mb-3 flex shrink-0 gap-1 rounded-2xl bg-slate-100 p-1">
          {TABS.map(t => (
            <button
              key={t.k}
              type="button"
              onClick={() => setTab(t.k)}
              className={cn(
                "relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition duration-150",
                tab === t.k
                  ? "bg-white text-indigo-700 shadow-[0_2px_4px_rgba(15,23,42,.06),0_6px_14px_-4px_rgba(79,70,229,.3)]"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
              {t.warn && <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_0_3px_rgba(239,68,68,.2)]" />}
            </button>
          ))}
        </div>

        {/* محتوى التاب */}
        <div className={cn("flex-1 overflow-y-auto bg-slate-50/80 px-4 py-4 [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin]", FIELDS)}>
          <div className={pane("customer")}>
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
          </div>

          <div className={pane("lab")}>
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

          <div className={pane("ins")}>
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
              opticalCap={calc.opticalCap}
              remainingCap={calc.remainingCap}
              insuranceExceedsCap={calc.insuranceExceedsCap}
              insuranceExpired={calc.insuranceExpired}
              selectedCustomer={customer.selectedCustomer}
              onVerifyInsurance={hasEligibilityPermission ? handleVerifyInsurance : undefined}
              isVerifyingInsurance={eligibilityLoading}
            />
          </div>

          <div className={pane("pay")}>
            <TotalsSection
              afterDiscount={calc.afterDiscount}
              discount={calc.discount}
              tax={calc.tax}
              taxRate={calc.taxRate}
              total={calc.total}
              insurance={calc.insurance}
              customerPays={calc.customerPays}
            />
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
          </div>
        </div>

        {/* التحصيل */}
        <div className="shrink-0 bg-white shadow-[0_-14px_30px_-16px_rgba(15,23,42,.2)]">
          <SubmitSection
            disabled={disabled}
            amount={calc.customerPays}
            isPending={createSale.isPending}
            isError={createSale.isError}
            error={createSale.error}
            onSubmit={submit}
            missingInfo={missingInfo}
            b2bMissing={b2bMissing}
            labOrderMissing={labOrderMissing}
            insuranceError={calc.insuranceError}
            needsCustomerForInsurance={calc.needsCustomerForInsurance}
            insuranceExpired={calc.insuranceExpired}
            insuranceExceedsCap={calc.insuranceExceedsCap}
          />
        </div>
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

      {showEligibilityModal && eligibilityResult && (
        <EligibilityResultModal
          status={eligibilityResult.status}
          requestId={eligibilityResult.requestId}
          policies={eligibilityResult.policies}
          customerName={customer.selectedCustomer?.name ?? ""}
          onClose={() => setShowEligibilityModal(false)}
        />
      )}
    </>
  );
}