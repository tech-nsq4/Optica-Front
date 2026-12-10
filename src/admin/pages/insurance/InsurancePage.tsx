import { useInsurancePage, useInsuranceStats } from "./hooks";
import { MOCK_CLAIMS } from "./types";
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

  const { totalAmount, pendingSend, rejectedPct } =
    useInsuranceStats(MOCK_CLAIMS);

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
        />

        <StatusTabs statusTab={statusTab} setStatusTab={setStatusTab} />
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

        <ClaimsTable claims={filtered} />
      </div>
    </div>
  );
}
