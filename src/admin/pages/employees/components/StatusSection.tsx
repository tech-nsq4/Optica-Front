import { EmpSectionCard } from "./shared/EmpSectionCard";
import { EmpToggle }      from "./shared/EmpToggle";
import { EmpSelect }      from "./shared/EmpSelect";

const HOURS_OPTIONS = ["بدون قيود", "9:00 – 18:00", "9:00 – 23:00", "12:00 – 23:00"];

interface Props {
  active: boolean; setActive: (v: boolean) => void;
  hoursLimit: string; setHoursLimit: (v: string) => void;
}

export function StatusSection({ active, setActive, hoursLimit, setHoursLimit }: Props) {
  return (
    <EmpSectionCard title="الحالة">
      <div className="space-y-4">
        <EmpToggle checked={active} onChange={() => setActive(!active)} label="الحساب نشط" />
        <div>
          <p className="text-xs text-slate-400 mb-1 text-right">ساعات الدخول المسموحة</p>
          <EmpSelect value={hoursLimit} options={HOURS_OPTIONS} onChange={setHoursLimit} />
        </div>
      </div>
    </EmpSectionCard>
  );
}
