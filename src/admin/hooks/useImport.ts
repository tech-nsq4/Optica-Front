import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { importService } from "@/admin/services/import.service";

// ─── Query Keys ───────────────────────────────────────────────────────────────

export const IMPORT_KEYS = {
  template: ["import", "template"] as const,
  job: (id: number) => ["import", "job", id] as const,
};

// ─── Queries ──────────────────────────────────────────────────────────────────

/**
 * Get import template metadata
 */
export function useImportTemplate() {
  return useQuery({
    queryKey: IMPORT_KEYS.template,
    queryFn: () => importService.getTemplate(),
  });
}

/**
 * Get import job details
 */
export function useImportJob(id: number | null) {
  return useQuery({
    queryKey: IMPORT_KEYS.job(id!),
    queryFn: () => importService.getImportJob(id!),
    enabled: id !== null,
    refetchInterval: (query) => {
      const status = query.state.data?.data.status;
      // Poll every 2 seconds if pending
      return status === "pending" ? 2000 : false;
    },
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

/**
 * Upload CSV file for import
 */
export function useUploadImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => importService.uploadImport(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["import"] });
    },
  });
}

/**
 * Confirm import job
 */
export function useConfirmImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => importService.confirmImport(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: IMPORT_KEYS.job(id) });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
