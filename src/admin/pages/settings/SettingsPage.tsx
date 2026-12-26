import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import { TABS, type Tab } from "./settingsData";
import { EntityTab }      from "./components/EntityTab";
import { BranchesTab }    from "./components/BranchesTab";
import { BrandsTab }      from "./components/BrandsTab";
import { CategoriesTab }  from "./components/CategoriesTab";
import { InsurersTab }    from "./components/InsurersTab";
import { ExaminersTab }   from "./components/ExaminersTab";
import { IdentityTab }    from "./components/IdentityTab";
import { SalesTab }       from "./components/SalesTab";
import { LensOptionsTab } from "./components/LensOptionsTab";
import { MessagesTab }    from "./components/MessagesTab";
import { SubscriptionTab } from "./components/SubscriptionTab";
import { useAppStore } from "@/shared/store/useAppStore";
import { usePermissions } from "@/admin/hooks/usePermissions";

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("entity");
  const { adminUser } = useAppStore();
  const permissions = usePermissions();
  const canManageSettings =
    permissions.includes("*") || permissions.includes("settings.manage");

  const subscriberName = adminUser?.subscriber?.name || "المحل";
  const userRole = adminUser?.role?.name || adminUser?.title || "لوحة تحكم المحل";

  // تبويب العدسات والطلاءات ظاهر بس لمن يملك settings.manage
  const visibleTabs = TABS.filter(t => !t.requiresSettingsManage || canManageSettings);

  return (
    <div className="p-6 w-full" dir="rtl">
      {/* Header + Tabs — sticky white card */}
      <div className="sticky top-0 z-10 bg-white rounded-2xl px-6 pt-5 pb-0 mb-6" style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-slate-800">إعدادات {subscriberName}</h1>
          <p className="text-sm text-slate-400 mt-1">{userRole} · بيانات المنشأة تظهر في كل فاتورة، والهوية تظهر لكل الموظفين والعملاء.</p>
        </div>
        <div className="relative flex overflow-x-auto [&::-webkit-scrollbar]:hidden">
          <div className="absolute bottom-0 left-0 right-0 h-px bg-slate-200" />
          {visibleTabs.map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={cn(
                "relative shrink-0 px-5 pb-3 text-sm font-semibold transition cursor-pointer whitespace-nowrap",
                activeTab === t.key
                  ? "text-indigo-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-indigo-600 after:rounded-full"
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {activeTab === "entity"       && <EntityTab />}
      {activeTab === "branches"     && <BranchesTab />}
      {activeTab === "brands"       && <BrandsTab />}
      {activeTab === "categories"   && <CategoriesTab />}
      {activeTab === "insurers"     && <InsurersTab />}
      {activeTab === "examiners"    && <ExaminersTab />}
      {activeTab === "identity"     && <IdentityTab />}
      {activeTab === "sales"        && <SalesTab />}
      {activeTab === "lens"         && canManageSettings && <LensOptionsTab />}
      {activeTab === "messages"     && <MessagesTab />}
      {activeTab === "subscription" && <SubscriptionTab />}
    </div>
  );
}
