import { useState, useMemo } from "react";
import { useAdminInsurers } from "@/admin/hooks/useInsurers";
import type { Claim, StatusTab } from "../types";
import { MOCK_CLAIMS } from "../types";

export function useInsurancePage() {
  const { data: insurersData, isLoading: insurersLoading } = useAdminInsurers();
  const insurers = insurersData?.data.insurers ?? [];

  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<StatusTab>("الكل");
  const [companyFilter, setCompanyFilter] = useState("كل الشركات");
  const [showCompDrop, setShowCompDrop] = useState(false);

  const companies = ["كل الشركات", ...insurers.map(i => i.name_ar || i.name)];

  const filtered = useMemo(() => {
    return MOCK_CLAIMS.filter(c => {
      const matchStatus = statusTab === "الكل" || c.status === statusTab;
      const matchCompany =
        companyFilter === "كل الشركات" || c.company === companyFilter;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.customer.includes(q) ||
        c.invoice.toLowerCase().includes(q);
      return matchStatus && matchCompany && matchSearch;
    });
  }, [statusTab, companyFilter, search]);

  return {
    insurers,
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
  };
}

export function useInsuranceStats(claims: Claim[]) {
  return useMemo(() => {
    const totalAmount = claims.reduce((a, c) => a + c.amount, 0);
    const pendingSend = claims.filter(c => c.status === "مسودة").length;
    const awaitingPay = claims.filter(c => c.status === "موافق عليها").length;
    const rejectedPct = Math.round(
      (claims.filter(c => c.status === "مرفوضة").length / claims.length) * 100
    );

    return {
      totalAmount,
      pendingSend,
      awaitingPay,
      rejectedPct,
      totalClaims: claims.length,
    };
  }, [claims]);
}
