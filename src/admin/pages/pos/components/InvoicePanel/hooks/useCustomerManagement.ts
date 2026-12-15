import { useState, useMemo } from "react";
import { usePOSCustomers, usePOSPrescriptions } from "@/admin/hooks/usePOS";
import type { POSCustomer } from "@/admin/services/pos.service";

/**
 * تحقق إذا كان تاريخ انتهاء الوثيقة لم ينتهِ
 */
function isInsuranceValid(expiryDate: string | null | undefined): boolean {
  if (!expiryDate) return false;
  const expiry = new Date(expiryDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return expiry >= today;
}

export function useCustomerManagement() {
  const [selectedCustomer, setSelectedCustomer] = useState<POSCustomer | null>(null);
  const [showQuick, setShowQuick] = useState(false);
  
  const customerId = selectedCustomer?.id ?? null;
  
  // التحقق من صلاحية التأمين: is_active + expires_at > today
  const hasInsurance = 
    !!selectedCustomer?.insurance?.is_active && 
    isInsuranceValid(selectedCustomer?.insurance?.expiry_date);

  // Data fetching
  const { data: customersData } = usePOSCustomers("");
  const customers: POSCustomer[] = customersData?.data.customers ?? [];

  // Prescriptions
  const { data: prescriptionsData } = usePOSPrescriptions(customerId);
  const allPrescriptions = prescriptionsData?.data.prescriptions ?? [];
  
  const customerPrescriptions = useMemo(
    () =>
      allPrescriptions
        .filter(rx => rx.customer_id === customerId && rx.status === "final")
        .sort((a, b) => new Date(b.examined_at).getTime() - new Date(a.examined_at).getTime()),
    [allPrescriptions, customerId]
  );

  return {
    selectedCustomer,
    setSelectedCustomer,
    showQuick,
    setShowQuick,
    customerId,
    hasInsurance,
    customers,
    customerPrescriptions,
  };
}
