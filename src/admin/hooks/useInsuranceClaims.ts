import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insuranceService } from "@/admin/services/insurance";

/**
 * Hook لإرسال مطالبة واحدة
 */
export function useSubmitClaim() {
  const qc = useQueryClient();
  
  return useMutation({
    mutationFn: (claimId: number) => insuranceService.submitClaim(claimId),
    onSuccess: () => {
      // تحديث قائمة المطالبات
      qc.invalidateQueries({ queryKey: ["insurance", "claims"] });
      qc.invalidateQueries({ queryKey: ["insurance", "receivables"] });
    },
  });
}

/**
 * Hook لإرسال كل المسودات
 */
export function useSubmitDrafts() {
  const qc = useQueryClient();
  
  return useMutation({
    mutationFn: () => insuranceService.submitDrafts(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["insurance", "claims"] });
      qc.invalidateQueries({ queryKey: ["insurance", "receivables"] });
    },
  });
}

/**
 * Hook لتسجيل سداد
 */
export function useRecordPayment() {
  const qc = useQueryClient();
  
  return useMutation({
    mutationFn: ({ claimId, payload }: { 
      claimId: number; 
      payload: { amount: number; reference?: string; paid_at: string } 
    }) => insuranceService.recordPayment(claimId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["insurance", "claims"] });
      qc.invalidateQueries({ queryKey: ["insurance", "receivables"] });
    },
  });
}


export function useWriteOff() {
  const qc = useQueryClient();
  
  return useMutation({
    mutationFn: (claimId: number) => insuranceService.writeOff(claimId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["insurance", "claims"] });
      qc.invalidateQueries({ queryKey: ["insurance", "receivables"] });
    },
  });
}
