import { useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";

export function useExpensesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categoryFilter, setCategoryFilter] = useState(searchParams.get("category") || "");
  const [fromDate, setFromDate] = useState(searchParams.get("from") || "");
  const [toDate, setToDate] = useState(searchParams.get("to") || "");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  const updateParams = useCallback(
    (updates: Record<string, string>) => {
      const newParams = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          newParams.set(key, value);
        } else {
          newParams.delete(key);
        }
      });
      setSearchParams(newParams);
    },
    [searchParams, setSearchParams]
  );

  const handleCategoryChange = useCallback(
    (value: string) => {
      setCategoryFilter(value);
      setPage(1);
      updateParams({ category: value, page: "1" });
    },
    [updateParams]
  );

  const handleFromDateChange = useCallback(
    (value: string) => {
      setFromDate(value);
      setPage(1);
      updateParams({ from: value, page: "1" });
    },
    [updateParams]
  );

  const handleToDateChange = useCallback(
    (value: string) => {
      setToDate(value);
      setPage(1);
      updateParams({ to: value, page: "1" });
    },
    [updateParams]
  );

  const handlePageChange = useCallback(
    (value: number) => {
      setPage(value);
      updateParams({ page: String(value) });
    },
    [updateParams]
  );

  return {
    categoryFilter,
    fromDate,
    toDate,
    page,
    setCategoryFilter: handleCategoryChange,
    setFromDate: handleFromDateChange,
    setToDate: handleToDateChange,
    setPage: handlePageChange,
  };
}
