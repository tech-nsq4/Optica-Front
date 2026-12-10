import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { healthService } from "@/super-admin/services/health.service";

export function useHealthReport() {
  return useQuery({
    queryKey: ["super-admin", "health"],
    queryFn: () => healthService.getReport(),
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60,
  });
}

export function useRunHealthCheck() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (checkKey: string) => healthService.runCheck(checkKey),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["super-admin", "health"] });
    },
  });
}
