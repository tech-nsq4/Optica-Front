import { useState, useCallback } from "react";
import type { ReportParams } from "@/admin/services/reports.service";
import { downloadCsv } from "./helpers";
import type { Tab, CsvFile } from "./types";
import {
  ReportsHeader,
  ReportsTabs,
  SalesTab,
  VATTab,
  StaffTab,
  StockTab,
} from "./components";

export function ReportsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("sales");
  const [preset, setPreset] = useState<ReportParams["preset"]>("month");
  const [exporter, setExporter] = useState<(() => CsvFile) | null>(null);

  const params: ReportParams = { preset };

  const registerExport = useCallback((build: (() => CsvFile) | null) => {
    setExporter(() => build);
  }, []);

  function handleExport() {
    if (exporter) downloadCsv(exporter());
  }

  return (
    <div className="p-6 w-full" dir="rtl">
      <ReportsHeader
        preset={preset}
        setPreset={setPreset}
        onExport={handleExport}
        canExport={!!exporter}
      />

      <ReportsTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Content */}
      <div role="tabpanel">
        {activeTab === "sales" && <SalesTab params={params} onExport={registerExport} />}
        {activeTab === "vat" && <VATTab params={params} onExport={registerExport} />}
        {activeTab === "staff" && <StaffTab params={params} onExport={registerExport} />}
        {activeTab === "stock" && <StockTab params={params} onExport={registerExport} />}
      </div>
    </div>
  );
}