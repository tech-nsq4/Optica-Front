import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { plansService } from "@/super-admin/services/plans.service";

export function usePlans() {
  return useQuery({
    queryKey: ["super-admin", "plans"],
    queryFn:  () => plansService.list(),
    staleTime: 1000 * 60 * 10,
  });
}

export function useUpdatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) =>
      plansService.update(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["super-admin", "plans"] }),
  });
}

export function useCreatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, unknown>) => plansService.create(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["super-admin", "plans"] }),
  });
}

export function useDeletePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => plansService.deactivate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["super-admin", "plans"] }),
  });
}

export function useActivatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => plansService.activate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["super-admin", "plans"] }),
  });
}