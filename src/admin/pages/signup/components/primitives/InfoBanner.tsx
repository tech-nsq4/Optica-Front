import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function InfoBanner({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="pt-1 text-[13px] leading-6 text-indigo-900">{children}</div>
    </div>
  );
}