import { useState, useEffect } from "react";
import { normalizePhone } from "@/shared/lib/utils";
import { isOnOrAfterToday } from "@/shared/utils/date";
import { customersService } from "@/admin/services/customers.service";

export function useCustomerForm() {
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

  const [duplicate, setDuplicate] = useState<{ id: number; name: string } | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [phoneError, setPhoneError] = useState<string>("");

  useEffect(() => {
    setPhoneError("");
    setDuplicate(null);

    if (!phone) return;

    const normalized = normalizePhone(phone);

    if (phone.replace(/\D/g, "").length >= 9 && !normalized) {
      setPhoneError("رقم الجوال غير صحيح. أدخل رقماً سعودياً مثل: 05XXXXXXXX أو +9665XXXXXXXX");
      return;
    }
    if (!normalized) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLookupLoading(true);
      try {
        const res = await customersService.lookup(normalized);
        if (!cancelled && res.data.exists && res.data.customer) {
          setDuplicate({ id: res.data.customer.id, name: res.data.customer.name });
        } else if (!cancelled) {
          setDuplicate(null);
        }
      } catch {
        if (!cancelled) setDuplicate(null);
      } finally {
        if (!cancelled) setLookupLoading(false);
      }
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [phone]);

  const insuranceExpired = expiresAt ? !isOnOrAfterToday(expiresAt) : false;
  const insDisabled = !insurerId;

  return {
    name, setName,
    phone, setPhone,
    idNumber, setIdNumber,
    dob, setDob,
    gender, setGender,
    channel, setChannel,
    insurerId, setInsurerId,
    policyNo, setPolicyNo,
    memberNo, setMemberNo,
    insClass, setInsClass,
    opticalCap, setOpticalCap,
    startsAt, setStartsAt,
    expiresAt, setExpiresAt,
    isB2B, setIsB2B,
    vatNumber, setVatNumber,
    crNumber, setCrNumber,
    consentExam, setConsentExam,
    consentMarketing, setConsentMarketing,
    duplicate,
    lookupLoading,
    phoneError,
    insuranceExpired,
    insDisabled,
  };
}
