import { useEffect } from "react";
import type { Prescription } from "@/admin/services/prescriptions.service";

export function usePrescriptionAutoSelect(
  customerPrescriptions: Prescription[],
  prescriptionId: number | null,
  setPrescriptionId: (id: number | null) => void,
  customerId: number | null
) {
  // Auto-select single prescription
  useEffect(() => {
    if (customerPrescriptions.length === 1 && !prescriptionId) {
      setPrescriptionId(customerPrescriptions[0].id);
    }
  }, [customerPrescriptions, prescriptionId, setPrescriptionId]);

  // Reset prescription when customer changes
  useEffect(() => {
    setPrescriptionId(null);
  }, [customerId, setPrescriptionId]);
}
