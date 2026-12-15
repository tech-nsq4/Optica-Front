import { useNavigate, Link } from "react-router-dom";
import { ChevronLeft, AlertCircle, Check, Loader2 } from "lucide-react";
import { isValidSaudiPhone, normalizePhone } from "@/shared/lib/utils";
import { SHADOW } from "./customersData";
import { BasicInfoSection, InsuranceSection, B2BSection, ConsentsSection } from "./components/CustomerFormSections";
import { useCreateCustomer } from "@/admin/hooks/useCustomers";
import { useAdminInsurers } from "@/admin/hooks/useInsurers";
import { useCustomerForm } from "./hooks/useCustomerForm";
import { riyalsToHalalas } from "@/admin/services/insurance.service";

export function CustomerNewPage() {
  const navigate = useNavigate();
  const { mutate: createCustomer, isPending, error: createError } = useCreateCustomer();

  const form = useCustomerForm();

  const { data: insurersData } = useAdminInsurers({ active_only: true });
  const insurers = insurersData?.data.insurers ?? [];

  function handleSave(andOpen: boolean) {
    if (!form.name.trim() || !form.phone.trim() || form.duplicate) return;
    const normalizedPhone = normalizePhone(form.phone);
    if (!normalizedPhone) return;
    createCustomer(
      {
        name: form.name.trim(),
        phone: normalizedPhone,
        national_id: form.idNumber || undefined,
        birth_date: form.dob || undefined,
        gender: (form.gender as "male" | "female") || undefined,
        preferred_channel: form.channel || undefined,
        insurer_id: form.insurerId ?? undefined,
        policy_no: form.policyNo || undefined,
        member_no: form.memberNo || undefined,
        class: form.insClass || undefined,
        optical_cap: form.opticalCap ? riyalsToHalalas(Number(form.opticalCap)) : undefined,
        starts_at: form.startsAt || undefined,
        expires_at: form.expiresAt || undefined,
        is_business: form.isB2B,
        ...(form.isB2B
          ? { vat_number: form.vatNumber || undefined, cr_number: form.crNumber || undefined }
          : {}),
        marketing_consent: form.consentMarketing,
        health_data_consent: form.consentExam,
      },
      {
        onSuccess: (res) => {
          if (andOpen) navigate(`/admin/customers/${res.data.customer.id}`);
          else navigate("/admin/customers");
        },
      }
    );
  }

  const errMsg = createError instanceof Error ? createError.message : "";
  const canSave = !!form.name.trim() && isValidSaudiPhone(form.phone) && !form.duplicate && !isPending && !form.phoneError;

  return (
    <div className="p-6 w-full" dir="rtl">
      {/* Header */}
      <div className="rounded-2xl bg-white px-6 pt-5 pb-5 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
          <Link to="/admin/customers" className="hover:text-indigo-500 transition cursor-pointer">
            العملاء
          </Link>
          <ChevronLeft className="h-3 w-3" />
          <span className="font-semibold text-slate-600">عميل جديد</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-800">عميل جديد</h1>
        <p className="text-sm text-slate-400 mt-1">الحقول المعلَّمة بـ * مطلوبة. بقية البيانات تُكمَّل لاحقاً.</p>
      </div>

      <div className="space-y-5">
        <BasicInfoSection
          name={form.name}
          onNameChange={form.setName}
          phone={form.phone}
          onPhoneChange={form.setPhone}
          lookupLoading={form.lookupLoading}
          phoneError={form.phoneError}
          idNumber={form.idNumber}
          onIdNumberChange={form.setIdNumber}
          dob={form.dob}
          onDobChange={form.setDob}
          gender={form.gender}
          onGenderChange={form.setGender}
          channel={form.channel}
          onChannelChange={form.setChannel}
        />

        <InsuranceSection
          insurers={insurers}
          insurerId={form.insurerId}
          onInsurerIdChange={form.setInsurerId}
          policyNo={form.policyNo}
          onPolicyNoChange={form.setPolicyNo}
          memberNo={form.memberNo}
          onMemberNoChange={form.setMemberNo}
          insClass={form.insClass}
          onInsClassChange={form.setInsClass}
          opticalCap={form.opticalCap}
          onOpticalCapChange={form.setOpticalCap}
          startsAt={form.startsAt}
          onStartsAtChange={form.setStartsAt}
          expiresAt={form.expiresAt}
          onExpiresAtChange={form.setExpiresAt}
          insDisabled={form.insDisabled}
          insuranceExpired={form.insuranceExpired}
        />

        <B2BSection
          isB2B={form.isB2B}
          onIsB2BChange={form.setIsB2B}
          vatNumber={form.vatNumber}
          onVatNumberChange={form.setVatNumber}
          crNumber={form.crNumber}
          onCrNumberChange={form.setCrNumber}
        />

        <ConsentsSection
          consentExam={form.consentExam}
          onConsentExamChange={form.setConsentExam}
          consentMarketing={form.consentMarketing}
          onConsentMarketingChange={form.setConsentMarketing}
        />

        {/* Duplicate warning */}
        {form.duplicate && (
          <div className="flex items-start gap-3 rounded-2xl bg-amber-50 border border-amber-200 px-5 py-4">
            <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
            <div className="text-right">
              <p className="text-sm font-semibold text-amber-800">يوجد عميل بنفس الجوال: {form.duplicate.name}</p>
              <p className="text-xs text-amber-600 mt-0.5">
                <Link
                  to={`/admin/customers/${form.duplicate.id}`}
                  className="underline font-semibold hover:text-amber-900 transition"
                >
                  افتح ملفه بدل إنشاء ملف مكرر.
                </Link>
              </p>
            </div>
          </div>
        )}

        {/* API error */}
        {errMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {errMsg}
          </div>
        )}

        {/* Footer */}
        <div
          className="rounded-2xl bg-white px-6 py-4 flex items-center justify-between"
          style={{ boxShadow: SHADOW }}
        >
          <button
            onClick={() => navigate("/admin/customers")}
            className="text-sm text-slate-500 hover:text-slate-700 transition cursor-pointer"
          >
            إلغاء
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSave(false)}
              disabled={!canSave}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              حفظ وإضافة آخر
            </button>
            <button
              onClick={() => handleSave(true)}
              disabled={!canSave}
              className="flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-600 transition cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              حفظ وفتح الملف
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
