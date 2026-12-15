import { Loader2 } from "lucide-react";
import { useInsurancePage, useInsuranceStats } from "./hooks";
import { useSubmitDrafts } from "@/admin/hooks/useInsuranceClaims";
import { useToast } from "@/shared/components/ToastContainer";
import {
  InsuranceHeader,
  StatusTabs,
  ClaimsFilters,
  ClaimsTable,
} from "./components";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function InsurancePage() {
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
    <div className="p-6 w-full" dir="rtl">
      {/* Header Card with Stats and Tabs */}
      <div
        className="rounded-2xl bg-white px-6 pt-5 pb-0 mb-6"
        style={{ boxShadow: SHADOW }}
      >
        <InsuranceHeader
          totalAmount={totalAmount}
          pendingSend={pendingSend}
          rejectedPct={rejectedPct}
          totalClaims={totalClaims}
          onSubmitDrafts={handleSubmitDrafts}
          isSubmittingDrafts={submitDrafts.isPending}
        />

        <StatusTabs statusTab={statusTab} setStatusTab={setStatusTab} claims={filtered} />
      </div>

      {/* Filters + Table Card */}
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ boxShadow: SHADOW }}
      >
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
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
          </div>
        ) : (
          <ClaimsTable claims={filtered} />
        )}
      </div>
    </div>
  );
}
