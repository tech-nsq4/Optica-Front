import { EmpField } from "./shared/EmpField";
import { EmpInput } from "./shared/EmpInput";
import { EmpSectionCard } from "./shared/EmpSectionCard";

interface Props {
  name: string;
  setName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  title: string;
  setTitle: (v: string) => void;
  empNum: string;
  setEmpNum: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  idNum: string;
  setIdNum: (v: string) => void;
}

export function PersonalSection({
  name,
  setName,
  phone,
  setPhone,
  title,
  setTitle,
  empNum,
  setEmpNum,
  email,
  setEmail,
  idNum,
  setIdNum,
}: Props) {
  return (
    <EmpSectionCard
      title="البيانات الشخصية"
      hint="الجوال هو اسم الدخول ولا يتكرر داخل المحل."
    >
      <div className="grid grid-cols-2 gap-4">
        <EmpField label="الاسم الكامل" required>
          <EmpInput value={name} onChange={setName} />
        </EmpField>
        <EmpField label="رقم الجوال (للدخول)" required>
          <EmpInput
            value={phone}
            onChange={setPhone}
            placeholder="05xxxxxxxx"
            dir="ltr"
          />
        </EmpField>
        <EmpField label="المسمى الوظيفي">
          <EmpInput
            value={title}
            onChange={setTitle}
            placeholder="مثال: كاشير أول"
          />
        </EmpField>
        <EmpField label="الرقم الوظيفي">
          <EmpInput value={empNum} onChange={setEmpNum} placeholder="اختياري" />
        </EmpField>
        <EmpField label="البريد الإلكتروني">
          <EmpInput
            value={email}
            onChange={setEmail}
            placeholder="اختياري: للتقارير"
            dir="ltr"
          />
        </EmpField>
        <EmpField label="رقم الهوية">
          <EmpInput
            value={idNum}
            onChange={setIdNum}
            placeholder="اختياري"
            dir="ltr"
          />
        </EmpField>
      </div>
    </EmpSectionCard>
  );
}
