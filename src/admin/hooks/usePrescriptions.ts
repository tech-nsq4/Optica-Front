import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  prescriptionsService,
  type ListParams,
  type PrescriptionPayload,
} from "@/admin/services/prescriptions.service";
import { useEffectiveBranchContext as useBranchContext } from "./useBranchContext";
import { useAppStore } from "@/shared/store/useAppStore";

const KEY = ["admin", "prescriptions"] as const;

export function usePrescriptions(params?: ListParams) {
  const branchId   = useBranchContext();
  const isLoggedIn = !!useAppStore((s) => s.adminToken);

  return useQuery({
    queryKey: [...KEY, branchId, params],
    queryFn:  () => prescriptionsService.list({ ...params, branch_id: branchId }),
    enabled:  isLoggedIn,
    staleTime: 1000 * 30,
  });
}

export function usePrescriptionCreateContext(customerId: number) {
  return useQuery({
    queryKey: [...KEY, "create-context", customerId],
    queryFn:  () => prescriptionsService.createContext(customerId),
    enabled:  !!customerId,
    staleTime: 0,
  });
}

export function usePrescription(id: number) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn:  () => prescriptionsService.get(id),
    enabled:  !!id,
    staleTime: 1000 * 60,
  });
}

export function useCreatePrescription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PrescriptionPayload) => prescriptionsService.create(payload),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdatePrescription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<PrescriptionPayload> }) =>
      prescriptionsService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useAmendPrescription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<PrescriptionPayload> }) =>
      prescriptionsService.amend(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
