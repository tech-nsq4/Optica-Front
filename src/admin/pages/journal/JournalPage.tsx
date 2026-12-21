import { Loader2 } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useJournalIndex } from "@/admin/hooks/useJournal";
import { JournalHeader, AccountsTable } from "./components";

export function JournalPage() {
  const canView = useHasPermission("journal.view");

  const { data, isLoading, isFetching, isError } = useJournalIndex();

  const accounts = data?.data.accounts ?? [];
  const lockedUntil = data?.data.locked_until ?? "";

  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20" dir="rtl">
        <p className="text-sm text-slate-500">ليس لديك صلاحية لعرض الحسابات المحاسبية</p>
      </div>
    );
  }

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* Header */}
      <JournalHeader isFetching={isFetching} />

      {/* Error banner */}
      {isError && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          تعذّر تحميل بيانات الحسابات. تحقق من الاتصال وأعد المحاولة.
        </div>
      )}

      {/* Locked Period Notice */}
      {lockedUntil && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          الفترة المحاسبية مقفلة حتى {lockedUntil}
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      )}

      {/* Accounts Table */}
      {!isLoading && <AccountsTable accounts={accounts} />}
    </div>
  );
}
