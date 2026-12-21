import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useTreasurySummary } from "@/admin/hooks/useTreasury";
import { useTreasuryPage } from "./hooks/useTreasuryPage";
import {
  TreasuryHeader,
  TreasurySummaryCards,
  TreasuryEntriesTable,
  TreasurySettlementsTable,
  CreateEntryDialog,
  CreateSettlementDialog,
} from "./components";

export function TreasuryPage() {
  const page = useTreasuryPage();
  const canView = useHasPermission("treasury.view");
  const canManage = useHasPermission("treasury.manage");

  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [settlementDialogOpen, setSettlementDialogOpen] = useState(false);

  const params = {
    from: page.fromDate || undefined,
    to: page.toDate || undefined,
  };

  const { data, isLoading, isFetching, isError } = useTreasurySummary(params);

  const summary = data?.data;

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20" dir="rtl">
        <p className="text-sm text-slate-500">ليس لديك صلاحية لعرض الخزينة</p>
      </div>
    );
  }

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* Header */}
      <TreasuryHeader
        fromDate={page.fromDate}
        toDate={page.toDate}
        isFetching={isFetching}
        isLoading={isLoading}
        onFromDateChange={page.setFromDate}
        onToDateChange={page.setToDate}
        onAddEntryClick={() => setEntryDialogOpen(true)}
        onAddSettlementClick={() => setSettlementDialogOpen(true)}
        canManage={canManage}
      />

      {/* Error banner */}
      {isError && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          تعذّر تحميل بيانات الخزينة. تحقق من الاتصال وأعد المحاولة.
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      )}

      {/* Content */}
      {!isLoading && summary && (
        <>
          {/* Summary Cards */}
          <TreasurySummaryCards summary={summary} />

          {/* Locked Period Notice */}
          {summary.locked_until && (
            <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              الفترة المحاسبية مقفلة حتى {summary.locked_until}
            </div>
          )}

          {/* Entries Table */}
          <TreasuryEntriesTable
            entries={summary.entries}
            canManage={canManage}
          />

          {/* Settlements Table */}
          {summary.provider_settlements.length > 0 && (
            <TreasurySettlementsTable
              settlements={summary.provider_settlements}
              canManage={canManage}
            />
          )}
        </>
      )}

      {/* Dialogs */}
      {entryDialogOpen && (
        <CreateEntryDialog
          onClose={() => setEntryDialogOpen(false)}
          onSuccess={() => setEntryDialogOpen(false)}
        />
      )}

      {settlementDialogOpen && (
        <CreateSettlementDialog
          onClose={() => setSettlementDialogOpen(false)}
          onSuccess={() => setSettlementDialogOpen(false)}
        />
      )}
    </div>
  );
}
