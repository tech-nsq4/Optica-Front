import { MapPin } from "lucide-react";
import type { Branch } from "@/admin/services/branches.service";

interface Props {
  selectedBranch: Branch | undefined;
}

export function NavBranchSelector({ selectedBranch }: Props) {
  return (
    <div className="hidden sm:block">
      <div className="flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5">
        <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
        <span className="text-sm text-indigo-700 font-medium">
          {selectedBranch
            ? `${selectedBranch.name} · ${selectedBranch.city}`
            : "الفرع"}
        </span>
      </div>
    </div>
  );
}
