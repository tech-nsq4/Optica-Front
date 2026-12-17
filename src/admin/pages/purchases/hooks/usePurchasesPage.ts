import { useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import type { PurchaseStatus } from "@/admin/services/purchases.service";

export function usePurchasesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [statusFilter, setStatusFilter] = useState<PurchaseStatus | "">(
    (searchParams.get("status") as PurchaseStatus) || ""
  );
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set("q", value);
    } else {
      params.delete("q");
    }
    params.set("page", "1");
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  return {
    statusFilter,
    setStatusFilter,
    search,
    setSearch,
    handleSearch,
    page,
    setPage,
  };
}
