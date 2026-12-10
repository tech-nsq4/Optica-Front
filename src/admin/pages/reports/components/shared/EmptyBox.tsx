import type { ReactNode } from "react";
import { SHADOW } from "./constants";

interface EmptyBoxProps {
  icon: ReactNode;
  message: string;
}

export function EmptyBox({ icon, message }: EmptyBoxProps) {
  return (
    <div
      className="rounded-2xl bg-white py-16 text-center text-slate-400"
      style={{ boxShadow: SHADOW }}
    >
      <div className="mx-auto mb-3 flex justify-center opacity-30">{icon}</div>
      <p className="text-sm">{message}</p>
    </div>
  );
}
