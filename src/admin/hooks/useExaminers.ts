import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { examinersService, type ExaminerPayload } from "@/admin/services/examiners.service";

const KEY = ["admin", "examiners"] as const;

export function useExaminers(branchId?: number) {
  return useQuery({
    queryKey: [...KEY, branchId],
    queryFn:  () => examinersService.list(branchId),
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateExaminer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ExaminerPayload) => examinersService.create(payload),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateExaminer(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ExaminerPayload) => examinersService.update(id, payload),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteExaminer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => examinersService.remove(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
