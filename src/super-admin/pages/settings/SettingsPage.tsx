import { useState } from "react";
import { Settings2 } from "lucide-react";
import { SHADOW } from "./components/settingsUi";
import { SettingsTabs, type SettingsTab } from "./components/SettingsTabs";
import { GeneralSettings }   from "./components/GeneralSettings";
import { ProvidersSettings } from "./components/ProvidersSettings";
import { ListsSettings }     from "./components/ListsSettings";
import { AnnounceSettings }  from "./components/AnnounceSettings";

function SettingsHeader({ children }: { children?: React.ReactNode }) {
  return (
    <div
      dir="rtl"
      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Settings2 className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-xl font-extrabold text-slate-800">إعدادات المنصة</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            تنطبق على كل المحلات. كل تعديل هنا يُسجَّل.
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}

export function SettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("general");

  return (
    <div className="mx-auto space-y-5 p-5" dir="rtl">
      <SettingsHeader>
        <SettingsTabs active={tab} onChange={setTab} />
      </SettingsHeader>

      {tab === "general"   && <GeneralSettings />}
      {tab === "providers" && <ProvidersSettings />}
      {tab === "lists"     && <ListsSettings />}
      {tab === "announce"  && <AnnounceSettings />}
    </div>
  );
}