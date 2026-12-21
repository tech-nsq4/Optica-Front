import { useState, useMemo } from "react";
import { useLabs } from "@/admin/hooks/useOrders";

export function useOrdersFilters() {
  const [search, setSearch] = useState("");
  const [labFilter, setLabFilter] = useState("all");
  const [lateOnly, setLateOnly] = useState(false);

  const labsQuery = useLabs();
  const allLabs = useMemo<string[]>(
    () => labsQuery.data?.data?.labs?.map((l) => l.name) ?? [],
    [labsQuery.data]
  );

  return {
    search,
    setSearch,
    labFilter,
    setLabFilter,
    lateOnly,
    setLateOnly,
    allLabs,
  };
}
