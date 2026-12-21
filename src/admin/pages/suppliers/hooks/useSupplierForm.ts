import { useState } from "react";
import type { Supplier } from "@/admin/services/suppliers.service";

export function useSupplierForm(supplier: Supplier | null) {
  const [name, setName] = useState(supplier?.name ?? "");
  const [phone, setPhone] = useState(supplier?.phone ?? "");
  const [email, setEmail] = useState(supplier?.email ?? "");
  const [isActive, setIsActive] = useState(supplier?.is_active ?? true);

  return {
    name,
    setName,
    phone,
    setPhone,
    email,
    setEmail,
    isActive,
    setIsActive,
  };
}
