import { useState } from "react";
import type { PaymentStatus, ZatcaStatus } from "@/admin/services/invoices.service";

export type TabType = "all" | "sale" | "return";

export function useInvoicesPage() {
  const [tab, setTab] = useState<TabType>("all");
  const [search, setSearch] = useState("");
  const [payFilter, setPayFilter] = useState<PaymentStatus | "">("");
  const [zatcaFilter, setZatcaFilter] = useState<ZatcaStatus | "">("");
  const [page, setPage] = useState(1);

  function handleTabChange(t: TabType) {
    setTab(t);
    setPage(1);
  }

  function handleSearch(v: string) {
    setSearch(v);
    setPage(1);
  }

  return {
    tab,
    setTab,
    search,
    setSearch,
    payFilter,
    setPayFilter,
    zatcaFilter,
    setZatcaFilter,
    page,
    setPage,
    handleTabChange,
    handleSearch,
  };
}
