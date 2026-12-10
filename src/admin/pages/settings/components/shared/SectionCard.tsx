import { SHADOW } from "../../settingsData";

export function SectionCard({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-6 mb-5" style={{ boxShadow: SHADOW }}>
      <div className="flex gap-6">
        <div className="shrink-0 w-48 text-right">
          <p className="text-sm font-bold text-slate-800">{title}</p>
          {hint && <p className="text-xs text-slate-400 mt-1 leading-relaxed">{hint}</p>}
        </div>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
