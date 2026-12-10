import type { ReactNode } from "react";
import { SHADOW } from "./constants";

interface TableCardProps {
  title: string;
  children: ReactNode;
}

export function TableCard({ title, children }: TableCardProps) {
  return (
    <div
      className="rounded-2xl bg-white overflow-hidden border border-slate-200"
      style={{ boxShadow: SHADOW }}
    >
      <div className="px-5 py-4 border-b border-slate-200">
        <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm border-collapse" dir="rtl">
          {children}
        </table>
      </div>
    </div>
  );
}
