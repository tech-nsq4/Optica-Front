import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ChevronLeft, AlertCircle, Check, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { normalizePhone, isValidSaudiPhone } from "@/shared/lib/utils";
import { SHADOW } from "./customersData";
import { FieldLabel, TextInput, SimpleSelect, Toggle, Checkbox, SectionCard } from "./components/FormComponents";
import { EligibilityButton } from "./components/EligibilityButton";
import { useCustomer, useUpdateCustomer } from "@/admin/hooks/useCustomers";
import { useAdminInsurers } from "@/admin/hooks/useInsurers";
import { usePermissions } from "@/admin/hooks/usePermissions";
import { riyalsToHalalas, halalasToRiyals } from "@/admin/services/insurance.service";

// الحد الأقصى للسقف في الباك: 100,000,000 هللة = 1,000,000 ر.س
const MAX_OPTICAL_CAP_RIYALS = 1_000_000;

function toDateOnly(dateTimeOrDate: string | null | undefined): string {
  if (!dateTimeOrDate) return "";
  return dateTimeOrDate.split("T")[0];
}

// تاريخ اليوم بالتوقيت المحلي بصيغة YYYY-MM-DD
function todayLocal(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

type ApiError = {
  response?: { data?: { message?: string; errors?: Record<string, string[]> } };
  message?: string;
} | null;

function extractErrorMessage(error: unknown): string {
  const e = error as ApiError;
  if (!e) return "";
  const fields = e.response?.data?.errors;
  if (fields) return Object.values(fields).flat().join(" • ");
  return e.response?.data?.message ?? e.message ?? "";
}

export function CustomerEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useCustomer(Number(id));
  const { mutate: updateCustomer, isPending, error: updateError } = useUpdateCustomer();
  const { data: insurersData } = useAdminInsurers({ active_only: true });
  const insurers = insurersData?.data.insurers ?? [];

  const c = data?.data.customer;
  const permissions = usePermissions();
  const hasEligibilityPermission =
    permissions.includes("*") || permissions.includes("insurance.eligibility");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "">("");
  const [channel, setChannel] = useState("");
  const [insurerId, setInsurerId] = useState<number | null>(null);
  const [policyNo, setPolicyNo] = useState("");
  const [memberNo, setMemberNo] = useState("");
  const [insClass, setInsClass] = useState("B");
  const [opticalCap, setOpticalCap] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isB2B, setIsB2B] = useState(false);
  const [vatNumber, setVatNumber] = useState("");
  const [crNumber, setCrNumber] = useState("");
  const [consentExam, setConsentExam] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);

  const [originalInsurerId, setOriginalInsurerId] = useState<number | null>(null);
  const [originalIdNumber, setOriginalIdNumber] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [localError, setLocalError] = useState("");

  // تعبئة الفورم من الـ API
  useEffect(() => {
    if (!c) return;
    setName(c.name);
    setPhone(normalizePhone(c.phone) ?? c.phone);

    const nationalId = c.national_id ?? "";
    setIdNumber(nationalId);
    setOriginalIdNumber(nationalId);

    setDob(c.birth_date ?? "");
    setGender((c.gender as "male" | "female") ?? "");
    setChannel(c.preferred_channel ?? "");
    setIsB2B(c.is_business);
    setConsentExam(c.health_data_consent);
    setConsentMarketing(c.marketing_consent);

    if (c.insurance) {
      const insId = c.insurance.insurer_id;
      setInsurerId(insId);
      setOriginalInsurerId(insId);
      setPolicyNo(c.insurance.policy_no);
      setMemberNo(c.insurance.member_no);
      setInsClass(c.insurance.class);
      // هللة ← ريال للعرض
      setOpticalCap(String(halalasToRiyals(c.insurance.optical_cap)));
      setStartsAt(toDateOnly(c.insurance.starts_at));
      setExpiresAt(toDateOnly(c.insurance.expires_at));
    }
  }, [c]);

  const today = todayLocal();
  const insuranceExpired = expiresAt ? expiresAt < today : false;
  const insuranceNotStarted = startsAt ? startsAt > today : false;
  const insDisabled = !insurerId;

  const hasUnsavedInsuranceChanges = useMemo(() => {
    return insurerId !== originalInsurerId || idNumber !== originalIdNumber;
  }, [insurerId, originalInsurerId, idNumber, originalIdNumber]);

  function handlePhoneChange(val: string) {
    setPhone(val);
    if (val && val.replace(/\D/g, "").length >= 9 && !normalizePhone(val)) {
      setPhoneError("رقم الجوال غير صحيح. أدخل رقماً سعودياً مثل: 05XXXXXXXX أو +9665XXXXXXXX");
    } else {
      setPhoneError("");
    }
  }

  function handleSave() {
    setLocalError("");
    if (!name.trim() || !phone.trim()) return;
    const normalizedPhone = normalizePhone(phone);
    if (!normalizedPhone) return;

    // تحقق من السقف قبل الإرسال
    const capNumber = opticalCap ? Number(opticalCap) : null;
    if (capNumber !== null) {
      if (Number.isNaN(capNumber) || capNumber < 0) {
        setLocalError("سقف التغطية غير صحيح.");
        return;
      }
      if (capNumber > MAX_OPTICAL_CAP_RIYALS) {
        setLocalError(`سقف التغطية لا يمكن أن يتجاوز ${MAX_OPTICAL_CAP_RIYALS.toLocaleString("en-US")} ر.س.`);
        return;
      }
    }

    // تحقق من ترتيب التواريخ
    if (startsAt && expiresAt && startsAt > expiresAt) {
      setLocalError("تاريخ بداية الوثيقة لا يمكن أن يكون بعد تاريخ الانتهاء.");
      return;
    }

    updateCustomer(
      {
        id: Number(id),
        payload: {
          name: name.trim(),
          phone: normalizedPhone,
          national_id: idNumber || undefined,
          birth_date: dob || undefined,
          gender: (gender as "male" | "female") || undefined,
          preferred_channel: channel || undefined,
          insurer_id: insurerId ?? null,
          policy_no: policyNo || undefined,
          member_no: memberNo || undefined,
          class: insClass || undefined,
          optical_cap: capNumber !== null ? riyalsToHalalas(capNumber) : undefined,
          starts_at: startsAt || undefined,
          expires_at: expiresAt || undefined,
          is_business: isB2B,
          ...(isB2B ? { vat_number: vatNumber || undefined, cr_number: crNumber || undefined } : {}),
          marketing_consent: consentMarketing,
          health_data_consent: consentExam,
        },
      },
      {
        onSuccess: () => {
          setOriginalInsurerId(insurerId);
          setOriginalIdNumber(idNumber);
          navigate(`/admin/customers/${id}`);
        },
      }
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  const errMsg = localError || extractErrorMessage(updateError);

  return (
    <div className="p-6 w-full" dir="rtl">
      {/* Header */}
      <div className="rounded-2xl bg-white px-6 pt-5 pb-5 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-3">
          <Link to="/admin/customers" className="hover:text-indigo-500 transition cursor-pointer">العملاء</Link>
          <ChevronLeft className="h-3 w-3" />
          <Link to={`/admin/customers/${id}`} className="hover:text-indigo-500 transition cursor-pointer">{c?.name ?? "..."}</Link>
          <ChevronLeft className="h-3 w-3" />
          <span className="font-semibold text-slate-600">تعديل</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-800">تعديل بيانات العميل</h1>
      </div>

      <div className="space-y-5">
        {/* البيانات الأساسية */}
        <SectionCard label="البيانات الأساسية" hint="الجوال هو معرِّف العميل الرئيسي ولا يتكرر.">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel required>الاسم الكامل</FieldLabel>
                <TextInput value={name} onChange={setName} placeholder="مثال: سارة العتيبي" />
              </div>
              <div>
                <FieldLabel required>الجوال</FieldLabel>
                <TextInput value={phone} onChange={handlePhoneChange} placeholder="05XXXXXXXX أو +966XXXXXXXXX" dir="ltr" />
                {phoneError && <p className="mt-1 text-xs text-red-500 text-right">{phoneError}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel>رقم الهوية أو الإقامة</FieldLabel>
                <TextInput value={idNumber} onChange={setIdNumber} placeholder="10 أرقام" dir="ltr" />
              </div>
              <div>
                <FieldLabel>تاريخ الميلاد</FieldLabel>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white transition"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel>الجنس</FieldLabel>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1 w-fit">
                  {[{ v: "male", l: "ذكر" }, { v: "female", l: "أنثى" }].map((g) => (
                    <button
                      key={g.v}
                      type="button"
                      onClick={() => setGender(g.v as "male" | "female")}
                      className={cn(
                        "rounded-lg px-4 py-1.5 text-sm font-semibold transition cursor-pointer",
                        gender === g.v ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                      )}
                    >
                      {g.l}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <FieldLabel>قناة التواصل المفضلة</FieldLabel>
                <SimpleSelect
                  value={channel}
                  onChange={setChannel}
                  options={[
                    { value: "", label: "— اختر —" },
                    { value: "whatsapp", label: "واتساب" },
                    { value: "sms", label: "SMS" },
                    { value: "email", label: "بريد إلكتروني" },
                  ]}
                />
              </div>
            </div>
          </div>
        </SectionCard>

        {/* التأمين الطبي */}
        <SectionCard label="التأمين الطبي" hint="إذا كانت الوثيقة تغطي النظارات، تُخصم حصة التأمين في نقطة البيع.">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel>شركة التأمين</FieldLabel>
                <SimpleSelect
                  value={String(insurerId ?? "")}
                  onChange={(v) => setInsurerId(v ? Number(v) : null)}
                  options={[
                    { value: "", label: "بدون تأمين" },
                    ...insurers.map((i) => ({ value: String(i.id), label: i.name_ar })),
                  ]}
                />
              </div>
              <div>
                <FieldLabel>رقم الوثيقة</FieldLabel>
                <TextInput value={policyNo} onChange={setPolicyNo} placeholder="BUP-XXXXXX" dir="ltr" disabled={insDisabled} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel>رقم العضوية</FieldLabel>
                <TextInput value={memberNo} onChange={setMemberNo} placeholder="M-XXXXXX" dir="ltr" disabled={insDisabled} />
              </div>
              <div>
                <FieldLabel>الفئة</FieldLabel>
                <SimpleSelect
                  value={insClass}
                  onChange={setInsClass}
                  options={["VIP", "A", "B", "عادي"].map((v) => ({ value: v, label: v }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel>سقف تغطية النظارات (ر.س/سنة)</FieldLabel>
                <TextInput value={opticalCap} onChange={setOpticalCap} placeholder="2000" dir="ltr" disabled={insDisabled} />
              </div>
              <div>
                <FieldLabel>تاريخ بداية الوثيقة</FieldLabel>
                <input
                  type="date"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  disabled={insDisabled}
                  className={cn(
                    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white transition",
                    insDisabled && "opacity-50 cursor-not-allowed",
                    insuranceNotStarted && "border-amber-300 bg-amber-50"
                  )}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel>تاريخ انتهاء الوثيقة</FieldLabel>
                <input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  disabled={insDisabled}
                  className={cn(
                    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white transition",
                    insDisabled && "opacity-50 cursor-not-allowed",
                    insuranceExpired && "border-rose-300 bg-rose-50"
                  )}
                />
              </div>
              <div className="flex items-end">
                <EligibilityButton
                  customerId={Number(id)}
                  nationalId={idNumber}
                  insurerId={insurerId}
                  hasUnsavedChanges={hasUnsavedInsuranceChanges}
                  hasPermission={hasEligibilityPermission}
                />
              </div>
            </div>

            {insuranceExpired && (
              <div className="flex items-start gap-3 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3">
                <AlertCircle className="h-4 w-4 text-rose-500 mt-0.5 shrink-0" />
                <p className="text-xs text-rose-700">الوثيقة منتهية. لن تُخصم حصة التأمين حتى تحديثها.</p>
              </div>
            )}

            {insuranceNotStarted && (
              <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3">
                <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-700">
                  الوثيقة لم تبدأ بعد، ولن تُخصم حصة التأمين قبل تاريخ البداية.
                </p>
              </div>
            )}
          </div>
        </SectionCard>

        {/* منشأة B2B */}
        <SectionCard label="منشأة (B2B)" hint="فقط لعملاء الشركات.">
          <div className="space-y-4">
            <Toggle on={isB2B} onChange={setIsB2B} label="العميل منشأة" />
            {isB2B && (
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <FieldLabel required>الرقم الضريبي</FieldLabel>
                  <TextInput value={vatNumber} onChange={setVatNumber} placeholder="3XXXXXXXXXXXXX3" dir="ltr" />
                  <p className="text-[11px] text-slate-400 mt-1">15 رقماً، يبدأ بـ 3 وينتهي بـ 3</p>
                </div>
                <div>
                  <FieldLabel>السجل التجاري</FieldLabel>
                  <TextInput value={crNumber} onChange={setCrNumber} placeholder="10XXXXXXXX" dir="ltr" />
                </div>
              </div>
            )}
          </div>
        </SectionCard>

        {/* الموافقات */}
        <SectionCard label="الموافقات" hint="مطلوبة وفق نظام حماية البيانات الشخصية.">
          <div className="space-y-3">
            <Checkbox checked={consentExam} onChange={setConsentExam} label="يوافق العميل على حفظ بيانات فحص النظر في ملفه" />
            <Checkbox checked={consentMarketing} onChange={setConsentMarketing} label="يوافق على رسائل التذكير والعروض" />
          </div>
        </SectionCard>

        {errMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {errMsg}
          </div>
        )}

        {/* Footer */}
        <div className="rounded-2xl bg-white px-6 py-4 flex items-center justify-between" style={{ boxShadow: SHADOW }}>
          <button
            type="button"
            onClick={() => navigate(`/admin/customers/${id}`)}
            className="text-sm text-slate-500 hover:text-slate-700 transition cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!name.trim() || !phone.trim() || !!phoneError || !isValidSaudiPhone(phone) || isPending}
            className="flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-600 transition cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            حفظ التعديلات
          </button>
        </div>
      </div>
    </div>
  );
}