import { AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { FieldLabel, TextInput, SimpleSelect, Toggle, Checkbox, SectionCard } from "./FormComponents";

interface BasicInfoProps {
  name: string;
  onNameChange: (v: string) => void;
  phone: string;
  onPhoneChange: (v: string) => void;
  lookupLoading: boolean;
  phoneError: string;
  idNumber: string;
  onIdNumberChange: (v: string) => void;
  dob: string;
  onDobChange: (v: string) => void;
  gender: string;
  onGenderChange: (v: "male" | "female") => void;
  channel: string;
  onChannelChange: (v: string) => void;
}

export function BasicInfoSection(props: BasicInfoProps) {
  return (
    <SectionCard label="البيانات الأساسية" hint="الجوال هو معرِّف العميل الرئيسي ولا يتكرر.">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel required>الاسم الكامل</FieldLabel>
            <TextInput value={props.name} onChange={props.onNameChange} placeholder="مثال: سارة العتيبي" />
          </div>
          <div>
            <FieldLabel required>الجوال</FieldLabel>
            <div className="relative">
              <TextInput
                value={props.phone}
                onChange={props.onPhoneChange}
                placeholder="05XXXXXXXX أو +966XXXXXXXXX"
                dir="ltr"
              />
              {props.lookupLoading && (
                <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-slate-400" />
              )}
            </div>
            {props.phoneError && <p className="mt-1 text-xs text-red-500 text-right">{props.phoneError}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>رقم الهوية أو الإقامة</FieldLabel>
            <TextInput value={props.idNumber} onChange={props.onIdNumberChange} placeholder="10 أرقام" dir="ltr" />
          </div>
          <div>
            <FieldLabel>تاريخ الميلاد</FieldLabel>
            <input
              type="date"
              value={props.dob}
              onChange={(e) => props.onDobChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white transition"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>الجنس</FieldLabel>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1 w-fit">
              {[
                { v: "male", l: "ذكر" },
                { v: "female", l: "أنثى" },
              ].map((g) => (
                <button
                  key={g.v}
                  type="button"
                  onClick={() => props.onGenderChange(g.v as "male" | "female")}
                  className={cn(
                    "rounded-lg px-4 py-1.5 text-sm font-semibold transition cursor-pointer",
                    props.gender === g.v
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "text-slate-400 hover:text-slate-600"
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
              value={props.channel}
              onChange={props.onChannelChange}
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
  );
}

interface InsuranceProps {
  insurers: Array<{ id: number; name_ar: string }>;
  insurerId: number | null;
  onInsurerIdChange: (v: number | null) => void;
  policyNo: string;
  onPolicyNoChange: (v: string) => void;
  memberNo: string;
  onMemberNoChange: (v: string) => void;
  insClass: string;
  onInsClassChange: (v: string) => void;
  opticalCap: string;
  onOpticalCapChange: (v: string) => void;
  startsAt: string;
  onStartsAtChange: (v: string) => void;
  expiresAt: string;
  onExpiresAtChange: (v: string) => void;
  insDisabled: boolean;
  insuranceExpired: boolean;
  eligibilityButton?: React.ReactNode;
}

export function InsuranceSection(props: InsuranceProps) {
  return (
    <SectionCard
      label="التأمين الطبي"
      hint="إذا كانت الوثيقة تغطي النظارات، تُخصم حصة التأمين في نقطة البيع."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>شركة التأمين</FieldLabel>
            <SimpleSelect
              value={String(props.insurerId ?? "")}
              onChange={(v) => props.onInsurerIdChange(v ? Number(v) : null)}
              options={[
                { value: "", label: "بدون تأمين" },
                ...props.insurers.map((i) => ({ value: String(i.id), label: i.name_ar })),
              ]}
            />
          </div>
          <div>
            <FieldLabel>رقم الوثيقة</FieldLabel>
            <TextInput
              value={props.policyNo}
              onChange={props.onPolicyNoChange}
              placeholder="BUP-XXXXXX"
              dir="ltr"
              disabled={props.insDisabled}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>رقم العضوية</FieldLabel>
            <TextInput
              value={props.memberNo}
              onChange={props.onMemberNoChange}
              placeholder="M-XXXXXX"
              dir="ltr"
              disabled={props.insDisabled}
            />
          </div>
          <div>
            <FieldLabel>الفئة</FieldLabel>
            <SimpleSelect
              value={props.insClass}
              onChange={props.onInsClassChange}
              options={["VIP", "A", "B", "عادي"].map((v) => ({ value: v, label: v }))}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>سقف تغطية النظارات (ر.س/سنة)</FieldLabel>
            <TextInput
              value={props.opticalCap}
              onChange={props.onOpticalCapChange}
              placeholder="2000"
              dir="ltr"
              disabled={props.insDisabled}
            />
          </div>
          <div>
            <FieldLabel>تاريخ بداية الوثيقة</FieldLabel>
            <input
              type="date"
              value={props.startsAt}
              onChange={(e) => props.onStartsAtChange(e.target.value)}
              disabled={props.insDisabled}
              className={cn(
                "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white transition",
                props.insDisabled && "opacity-50 cursor-not-allowed"
              )}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>تاريخ انتهاء الوثيقة</FieldLabel>
            <input
              type="date"
              value={props.expiresAt}
              onChange={(e) => props.onExpiresAtChange(e.target.value)}
              disabled={props.insDisabled}
              className={cn(
                "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white transition",
                props.insDisabled && "opacity-50 cursor-not-allowed",
                props.insuranceExpired && "border-rose-300 bg-rose-50"
              )}
            />
          </div>
          {props.eligibilityButton && (
            <div className="flex items-end">
              {props.eligibilityButton}
            </div>
          )}
        </div>
        {props.insuranceExpired && (
          <div className="flex items-start gap-3 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3">
            <AlertCircle className="h-4 w-4 text-rose-500 mt-0.5 shrink-0" />
            <p className="text-xs text-rose-700 text-right">
              الوثيقة منتهية. لن تُخصم حصة التأمين حتى تحديثها.
            </p>
          </div>
        )}
      </div>
    </SectionCard>
  );
}

interface B2BProps {
  isB2B: boolean;
  onIsB2BChange: (v: boolean) => void;
  vatNumber: string;
  onVatNumberChange: (v: string) => void;
  crNumber: string;
  onCrNumberChange: (v: string) => void;
}

export function B2BSection(props: B2BProps) {
  return (
    <SectionCard label="منشأة (B2B)" hint="فقط لعملاء الشركات.">
      <div className="space-y-4">
        <Toggle on={props.isB2B} onChange={props.onIsB2BChange} label="العميل منشأة" />
        {props.isB2B && (
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <FieldLabel required>الرقم الضريبي</FieldLabel>
              <TextInput
                value={props.vatNumber}
                onChange={props.onVatNumberChange}
                placeholder="3XXXXXXXXXXXXX3"
                dir="ltr"
              />
              <p className="text-[11px] text-slate-400 mt-1">15 رقماً، يبدأ بـ 3 وينتهي بـ 3</p>
            </div>
            <div>
              <FieldLabel>السجل التجاري</FieldLabel>
              <TextInput value={props.crNumber} onChange={props.onCrNumberChange} placeholder="10XXXXXXXX" dir="ltr" />
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  );
}

interface ConsentsProps {
  consentExam: boolean;
  onConsentExamChange: (v: boolean) => void;
  consentMarketing: boolean;
  onConsentMarketingChange: (v: boolean) => void;
}

export function ConsentsSection(props: ConsentsProps) {
  return (
    <SectionCard label="الموافقات" hint="مطلوبة وفق نظام حماية البيانات الشخصية.">
      <div className="space-y-3">
        <Checkbox
          checked={props.consentExam}
          onChange={props.onConsentExamChange}
          label="يوافق العميل على حفظ بيانات فحص النظر في ملفه"
        />
        <Checkbox
          checked={props.consentMarketing}
          onChange={props.onConsentMarketingChange}
          label="يوافق على رسائل التذكير والعروض"
        />
      </div>
    </SectionCard>
  );
}
