import { useAppStore } from "@/shared/store/useAppStore";
import { cleanText } from "@/shared/lib/text";
import { BranchSelector } from "../BranchSelector";

function getInitials(name: string) {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length > 1) return (Array.from(parts[0])[0] + Array.from(parts[1])[0]).toUpperCase();
  return Array.from(name).slice(0, 2).join("").toUpperCase();
}

export function SidebarHeader() {
  const { adminUser } = useAppStore();

  const subscriberName = cleanText(adminUser?.subscriber?.name) || "المحل";
  const userRole = cleanText(adminUser?.role?.name || adminUser?.title) || "Admin";

  return (
    <div className="shrink-0 space-y-3 px-3 pb-3 pt-4">
      <div className="flex items-center gap-3 rounded-2xl border border-indigo-100/70 bg-gradient-to-b from-indigo-50/70 to-white p-3">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-sm font-bold text-white shadow-md shadow-indigo-200">
            {getInitials(subscriberName)}
          </div>
          <span
            className="absolute -bottom-0.5 -start-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"
            aria-hidden="true"
          />
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-slate-800">{subscriberName}</p>
          <p className="mt-0.5 truncate text-[11px] text-slate-400">لوحة تحكم المحل</p>
          <span className="mt-1.5 inline-flex max-w-full items-center rounded-full border border-indigo-100 bg-white px-2 py-0.5 text-[10px] font-semibold text-indigo-600">
            <span className="truncate">{userRole}</span>
          </span>
        </div>
      </div>

      {/* Branch Selector */}
      <BranchSelector />
    </div>
  );
}