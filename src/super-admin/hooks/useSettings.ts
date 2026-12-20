import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsService } from "@/super-admin/services/settings.service";

const SETTINGS_KEY = ["super-admin", "settings"] as const;
const INSURERS_KEY  = ["super-admin", "insurers"]  as const;
const ANNOUNCE_KEY  = ["super-admin", "announcements"] as const;

// ─── Settings ─────────────────────────────────────────────────────────────────

export function useSettings() {
  return useQuery({
    queryKey: SETTINGS_KEY,
    queryFn: () => settingsService.getAll(),
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateGeneralSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Parameters<typeof settingsService.updateGeneral>[0]) =>
      settingsService.updateGeneral(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: SETTINGS_KEY }),
  });
}

export function useUpdateProviderSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      settingsService.updateProviders(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: SETTINGS_KEY }),
  });
}

// ─── Insurers ─────────────────────────────────────────────────────────────────

export function useInsurers(params?: { active_only?: boolean; q?: string }) {
  return useQuery({
    queryKey: [...INSURERS_KEY, params],
    queryFn: () => settingsService.listInsurers(params),
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateInsurer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Parameters<typeof settingsService.createInsurer>[0]) =>
      settingsService.createInsurer(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INSURERS_KEY });
      qc.invalidateQueries({ queryKey: SETTINGS_KEY }); // refreshes insurers_count
    },
  });
}

export function useUpdateInsurer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: Parameters<typeof settingsService.updateInsurer>[1] }) =>
      settingsService.updateInsurer(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: INSURERS_KEY }),
  });
}

export function useDeleteInsurer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => settingsService.deleteInsurer(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INSURERS_KEY });
      qc.invalidateQueries({ queryKey: SETTINGS_KEY });
    },
  });
}

// ─── Announcements ────────────────────────────────────────────────────────────

export function useAnnouncements() {
  return useQuery({
    queryKey: ANNOUNCE_KEY,
    queryFn: () => settingsService.listAnnouncements(),
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Parameters<typeof settingsService.createAnnouncement>[0]) =>
      settingsService.createAnnouncement(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ANNOUNCE_KEY }),
  });
}
