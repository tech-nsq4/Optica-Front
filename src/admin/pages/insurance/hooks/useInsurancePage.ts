import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAdminInsurers } from "@/admin/hooks/useInsurers";
import { insuranceService } from "@/admin/services/insurance";
import type { Claim, StatusTab } from "../types";
import { transformClaim } from "../helpers";

export function useInsurancePage() {
  const { data: insurersData, isLoading: insurersLoading } = useAdminInsurers();
  const insurers = useMemo(
    () => insurersData?.data.insurers ?? [],
    [insurersData]
  );

  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<StatusTab>("الكل");
  const [companyFilter, setCompanyFilter] = useState("كل الشركات");
  const [showCompDrop, setShowCompDrop] = useState(false);

  const insurerId = useMemo(
    () =>
      companyFilter === "كل الشركات"
        ? undefined
        : insurers.find(i => (i.name_ar || i.name) === companyFilter)?.id,
    [companyFilter, insurers]
  );

  const { data: claimsData, isLoading: claimsLoading } = useQuery({
    queryKey: ["insurance", "claims", insurerId ?? "all"],
    queryFn: () => insuranceService.getClaims({ insurer: insurerId }),
    staleTime: 1000 * 30,
  });

  const allClaims = useMemo<Claim[]>(
    () => (claimsData?.data?.claims ?? []).map(transformClaim),
    [claimsData]
  );

  const companies = useMemo(
    () => ["كل الشركات", ...insurers.map(i => i.name_ar || i.name)],
    [insurers]
  );

  const claimsForTabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allClaims;

    return allClaims.filter(
      c =>
        c.id.toLowerCase().includes(q) ||
        c.customer.toLowerCase().includes(q) ||
        c.invoice.toLowerCase().includes(q)
    );
  }, [allClaims, search]);

  const filtered = useMemo(
    () =>
      statusTab === "الكل"
        ? claimsForTabs
        : claimsForTabs.filter(c => c.status === statusTab),
    [claimsForTabs, statusTab]
  );

  return {
    insurers,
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
    claimsForTabs,
    filtered,
  };
}

export function useInsuranceStats(claims: Claim[]) {
  return useMemo(() => {
    const totalAmount = claims.reduce((a, c) => a + c.amount, 0);
    const pendingSend = claims.filter(c => c.status === "مسودة").length;
    const awaitingPay = claims.filter(c => c.status === "موافق عليها").length;
    const rejectedPct =
      claims.length > 0
        ? Math.round(
            (claims.filter(c => c.status === "مرفوضة").length / claims.length) * 100
          )
        : 0;

    return {
      totalAmount,
      pendingSend,
      awaitingPay,
      rejectedPct,
      totalClaims: claims.length,
    };
  }, [claims]);
}