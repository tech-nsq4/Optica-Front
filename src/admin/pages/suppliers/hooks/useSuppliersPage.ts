import { useState } from "react";
import type { Supplier } from "@/admin/services/suppliers.service";

export function useSuppliersPage() {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<Supplier | null | "new">(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  return {
    search,
    setSearch,
    modal,
    setModal,
    deletingId,
    setDeletingId,
  };
}

export function useSupplierFilter(suppliers: Supplier[], search: string) {
  return suppliers.filter(
    s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.includes(search) ||
      (s.email && s.email.toLowerCase().includes(search.toLowerCase()))
  );
}
