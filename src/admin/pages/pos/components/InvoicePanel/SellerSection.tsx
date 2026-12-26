import { UserCheck } from "lucide-react";
import type { PosSeller } from "@/admin/services/pos.service";
import { cn } from "@/shared/lib/utils";
import { inputCls, labelCls } from "./helpers/constants";

interface Props {
  sellers: PosSeller[];
  salespersonId: number | null;
  onSelect: (id: number | null) => void;
}

export function SellerSection({ sellers, salespersonId, onSelect }: Props) {
  if (sellers.length === 0) return null;

  return (
    <div>
      <div className={cn("mb-1 flex items-center gap-1.5")}>
        <UserCheck className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <span className={cn(labelCls, "mb-0")}>البائع</span>
      </div>
      <select
        value={salespersonId ?? ""}
        onChange={e => onSelect(e.target.value ? Number(e.target.value) : null)}
        className={inputCls}
      >
        <option value="">بدون بائع</option>
        {sellers.map(s => (
          <option key={s.id} value={s.id}>
            {s.name}
            {s.title ? ` — ${s.title}` : ""}
            {s.is_current_user ? " (أنت)" : ""}
          </option>
        ))}
      </select>
    </div>
  );
}
