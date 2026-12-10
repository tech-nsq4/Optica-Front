import { SHADOW } from "../../employeesData";

export function EmpSectionCard({ title, hint, children }: {
  title: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white p-6" style={{ boxShadow: SHADOW }}>
      <div className="flex gap-8">
        <div className="shrink-0 w-52 text-right">
          <p className="text-sm font-bold text-slate-800">{title}</p>
          {hint && <p className="text-xs text-slate-400 mt-1 leading-relaxed">{hint}</p>}
        </div>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
