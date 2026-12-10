import { useAppStore } from "@/shared/store/useAppStore";
import { BranchSelector } from "../BranchSelector";

export function SidebarHeader() {
  const { adminUser } = useAppStore();

  const subscriberName = adminUser?.subscriber?.name || "المحل";
  const userRole = adminUser?.role?.name || adminUser?.title || "Admin";
  
  // Generate initials from subscriber name
  const initials = subscriberName
    .split(" ")
    .map(word => word[0])
    .join("")
    .slice(0, 2);

  return (
    <div className="px-5 pt-6 pb-2 shrink-0 space-y-3">
      <div className="flex items-center gap-3">

        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-sm font-bold text-white shadow-md">
            {initials}
          </div>
          <span className="absolute -bottom-0.5 -left-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400" />
        </div>

        {/* Info */}
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-bold text-slate-800 truncate">{subscriberName}</span>
          <span className="text-[11px] text-slate-400">{userRole} · لوحة تحكم المحل</span>
        </div>

      </div>

      {/* Branch Selector */}
      <BranchSelector />
    </div>
  );
}
