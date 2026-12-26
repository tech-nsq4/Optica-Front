import { useState } from "react";
import { FileText, Loader2, ShieldCheck } from "lucide-react";
import { useInsurancePage, useInsuranceStats } from "./hooks";
import { useSubmitDrafts } from "@/admin/hooks/useInsuranceClaims";
import { useToast } from "@/shared/components/ToastContainer";
import {
  InsuranceHeader,
  StatusTabs,
  ClaimsFilters,
  ClaimsTable,
} from "./components";
import { InsuranceReceivablesPanel } from "./InsuranceReceivablesPanel";

const CARD = "rounded-2xl border border-slate-200/80 bg-white shadow-sm";

export function InsurancePage() {
  const [activeView, setActiveView] = useState<"claims" | "receivables">("claims");
  const {
    insurersLoading,
    claimsLoading,
    search,
    setSearch,
    statusTab,
    setStatusTab,
    companyFilter,
    setCompanyFilter,
    showCompDrop,
    setShowCompDrop,
    companies,
    filtered,
  } = useInsurancePage();

  const { totalAmount, pendingSend, rejectedPct, totalClaims } = useInsuranceStats(filtered);
  const submitDrafts = useSubmitDrafts();
  const toast = useToast();

  function handleSubmitDrafts() {
    if (!confirm(`هل تريد إرسال ${pendingSend} مطالبة مسودة إلى نفيس؟`)) {
      return;
    }

    submitDrafts.mutate(undefined, {
      onSuccess: (data) => {
        const result = data?.data;
        const submitted = result?.submitted ?? 0;
        const failed = result?.failed ?? 0;

        if (failed > 0) {
          toast.error(`تم إرسال ${submitted} مطالبة، فشل ${failed}`);
        } else {
          toast.success(`تم إرسال ${submitted} مطالبة بنجاح`);
        }
      },
      onError: (error: any) => {
        const msg = error?.response?.data?.message || "فشل إرسال المسودات";
        toast.error(msg);
      },
    });
  }

  return (
    <div className="insurance-page min-h-full w-full space-y-4 bg-slate-50/70 p-4 sm:p-6" dir="rtl">
      <header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-l from-indigo-700 via-indigo-800 to-slate-900 px-6 py-6 text-white sm:px-8">
        <div className="relative flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <ShieldCheck className="h-7 w-7" aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-bold">التأمين</h1>
            <p className="mt-1 text-sm text-indigo-100/90">متابعة مطالبات شركات التأمين</p>
          </div>
        </div>
        {!claimsLoading && (
          <div className="relative flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/15">
            <FileText className="h-4 w-4" aria-hidden />
            عدد المطالبات: {totalClaims}
          </div>
        )}
      </header>

      <nav
        aria-label="أقسام التأمين"
        className={`${CARD} flex flex-wrap gap-2 p-2`}
      >
        <button
          type="button"
          onClick={() => setActiveView("claims")}
          aria-pressed={activeView === "claims"}
          className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            activeView === "claims"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          المطالبات
        </button>
        <button
          type="button"
          onClick={() => setActiveView("receivables")}
          aria-pressed={activeView === "receivables"}
          className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            activeView === "receivables"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          أعمار ديون التأمين
        </button>
      </nav>

      {activeView === "receivables" ? (
        <InsuranceReceivablesPanel />
      ) : (
        <>
          <div className={`${CARD} px-5 pt-5 sm:px-6`}>
            <InsuranceHeader
              totalAmount={totalAmount}
              pendingSend={pendingSend}
              rejectedPct={rejectedPct}
              totalClaims={totalClaims}
              onSubmitDrafts={handleSubmitDrafts}
              isSubmittingDrafts={submitDrafts.isPending}
            />
            <StatusTabs
              statusTab={statusTab}
              setStatusTab={setStatusTab}
              claims={filtered}
            />
          </div>

          <div className={`${CARD} overflow-visible`}>
            <ClaimsFilters
              search={search}
              setSearch={setSearch}
              companyFilter={companyFilter}
              setCompanyFilter={setCompanyFilter}
              showCompDrop={showCompDrop}
              setShowCompDrop={setShowCompDrop}
              companies={companies}
              insurersLoading={insurersLoading}
            />

            {claimsLoading ? (
              <div
                className="flex items-center justify-center py-20"
                role="status"
                aria-label="جاري التحميل"
              >
                <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
              </div>
            ) : (
              <div className="overflow-x-auto rounded-b-2xl">
                <ClaimsTable claims={filtered} />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
