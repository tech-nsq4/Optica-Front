import { cn } from "@/shared/lib/utils";

const tabs = [
  { key: "overview",     label: "نظرة عامة" },
  { key: "subscription", label: "الاشتراك والفواتير" },
  { key: "zatka",        label: "الفروع وزاتكا" },
  { key: "users",        label: "المستخدمون" },
  { key: "log",          label: "سجل المنصة" },
];

interface Props {
  active: string;
  onChange: (key: string) => void;
}

export function StoreDetailTabs({ active, onChange }: Props) {
  return (
    <div className="flex items-center gap-1 border-b border-slate-200">
      {tabs.map(t => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={cn(
            "px-4 py-2.5 text-sm font-medium border-b-2 transition cursor-pointer -mb-px",
            active === t.key
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-700"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
