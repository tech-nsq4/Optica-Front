import { useState } from "react";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useCustomers } from "@/admin/hooks/useCustomers";
import { useAdminBranches } from "@/admin/hooks/useBranches";
import { useAdminInsurers } from "@/admin/hooks/useInsurers";

export function useCustomersPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [filterInsurance, setFilterInsurance] = useState("");
  const [filterB2B, setFilterB2B] = useState(false);
  const [showBranchDrop, setShowBranchDrop] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const { data, isLoading } = useCustomers({
    q: debouncedSearch,
    insurance: filterInsurance || undefined,
    b2b: filterB2B || undefined,
    page,
    per_page: 25,
  });

  const { data: branchesData } = useAdminBranches();
  const branches = branchesData?.data.branches ?? [];

  const { data: insurersData } = useAdminInsurers();
  const insurersMap = Object.fromEntries(
    (insurersData?.data.insurers ?? []).map((i) => [i.id, i.name_ar || i.name])
  );

  const customers = data?.data.customers ?? [];
  const meta = data?.meta;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleFilterB2BChange = (value: boolean) => {
    setFilterB2B(value);
    setPage(1);
  };

  const handleToggleAll = () => {
    if (customers.every((c) => selected.has(String(c.id)))) {
      setSelected(new Set());
    } else {
      setSelected(new Set(customers.map((c) => String(c.id))));
    }
  };

  const handleToggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return {
    // State
    search,
    filterB2B,
    showBranchDrop,
    showQuickAdd,
    page,
    selected,

    // Data
    customers,
    branches,
    insurersMap,
    meta,
    isLoading,

    // Setters
    setSearch: handleSearchChange,
    setFilterB2B: handleFilterB2BChange,
    setShowBranchDrop,
    setShowQuickAdd,
    setPage,

    // Actions
    handleToggleAll,
    handleToggle,
  };
}
