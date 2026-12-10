import { cn } from "@/shared/lib/utils";

const tabs = [
  { key: "general",     label: "عام" },
  { key: "providers",   label: "مزودو الخدمة" },
  { key: "lists",       label: "القوائم المرجعية" },
  { key: "announce",    label: "إعلان للمحلات" },
];

interface Props {
  active: string;
  onChange: (k: string) => void;
}

export function SettingsTabs({ active, onChange }: Props) {
  return (
    <div className="flex items-center gap-1 border-b border-slate-200">
      {tabs.map(t => (
        <button key={t.key} onClick={() => onChange(t.key)}
          className={cn(
            "px-5 py-2.5 text-sm font-medium border-b-2 transition cursor-pointer -mb-px",
            active === t.key
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-700"
          )}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
