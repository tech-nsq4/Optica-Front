import { cn } from "@/shared/lib/utils";

export type SettingsTab = "general" | "providers" | "lists" | "announce";

const TABS: { key: SettingsTab; label: string }[] = [
  { key: "general",   label: "عام" },
  { key: "providers", label: "مزودو الخدمة" },
  { key: "lists",     label: "القوائم المرجعية" },
  { key: "announce",  label: "إعلان للمحلات" },
];

interface Props {
  active: SettingsTab;
  onChange: (k: SettingsTab) => void;
}

export function SettingsTabs({ active, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-1 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-100">
      {TABS.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={cn(
            "cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition",
            active === t.key
              ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-100"
              : "text-slate-500 hover:text-slate-700"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}