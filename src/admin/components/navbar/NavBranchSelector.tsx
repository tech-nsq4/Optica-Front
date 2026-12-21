import { MapPin } from "lucide-react";
import type { Branch } from "@/admin/services/branches.service";

interface Props {
  selectedBranch: Branch | undefined;
}

export function NavBranchSelector({ selectedBranch }: Props) {
  const label = selectedBranch ? `${selectedBranch.name} · ${selectedBranch.city}` : "الفرع";

  return (
    <div className="hidden sm:block">
      <div
        className="flex max-w-[16rem] items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5"
        title={label}
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" aria-hidden="true" />
        <span className="truncate text-sm font-medium text-indigo-700">{label}</span>
      </div>
    </div>
  );
}