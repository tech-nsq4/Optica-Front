import { useState } from "react";
import { SettingsHeader }    from "./components/SettingsHeader";
import { SettingsTabs }      from "./components/SettingsTabs";
import { GeneralSettings }   from "./components/GeneralSettings";
import { ProvidersSettings } from "./components/ProvidersSettings";
import { ListsSettings }     from "./components/ListsSettings";
import { AnnounceSettings }  from "./components/AnnounceSettings";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function SettingsPage() {
  const [tab, setTab] = useState("general");

  return (
    <div className="p-5 max-w-5xl mx-auto space-y-4" dir="rtl">
      <SettingsHeader />

      {/* Tabs Card */}
      <div className="rounded-2xl bg-white px-5 pt-2" style={{ boxShadow: SHADOW }}>
        <SettingsTabs active={tab} onChange={setTab} />
      </div>

      {tab === "general"   && <GeneralSettings />}
      {tab === "providers" && <ProvidersSettings />}
      {tab === "lists"     && <ListsSettings />}
      {tab === "announce"  && <AnnounceSettings />}
    </div>
  );
}
