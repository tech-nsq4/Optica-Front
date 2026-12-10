import type { ComponentType, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";
import { SHADOW, TONES } from "./constants";

interface KpiCardProps {
  icon?: ComponentType<{ className?: string }>;
  tone?: keyof typeof TONES;
  label: string;
  children: ReactNode;
  footer?: ReactNode;
  badge?: ReactNode;
  valueClass?: string;
}

export function KpiCard({
  icon: Icon,
  tone,
  label,
  children,
  footer,
  badge,
  valueClass,
}: KpiCardProps) {
  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      {(Icon || badge) && (
        <div className="mb-3 flex items-start justify-between">
          {Icon && tone ? (
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full",
                TONES[tone]
              )}
            >
              <Icon className="h-5 w-5" />
            </div>
          ) : (
            <span />
          )}
          {badge}
        </div>
      )}
      <p className="text-xs text-slate-400 mb-1">{label}</p>
      <p className={cn("text-2xl font-bold text-slate-800 tabular-nums", valueClass)}>
        {children}
      </p>
      {footer}
    </div>
  );
}
