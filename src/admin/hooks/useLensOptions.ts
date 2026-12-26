import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  lensOptionsService,
  type CreateLensOptionPayload,
  type UpdateLensOptionPayload,
} from "@/admin/services/lensOptions.service";

/** مفتاح موحّد: أي تعديل من شاشة الإعدادات بيحدّث نقطة البيع فورًا */
export const LENS_OPTIONS_KEY = ["lens-options"] as const;

/**
 * قوائم أنواع العدسات والطلاءات.
 * - نقطة البيع: useLensOptions({ active_only: true })
 * - الإعدادات: useLensOptions() بدون باراميترات (يشمل غير النشط)
 */
export function useLensOptions(params?: { active_only?: boolean; kind?: "lens_type" | "coating" }) {
  return useQuery({
    queryKey: [...LENS_OPTIONS_KEY, params ?? {}],
    queryFn: () => lensOptionsService.list(params),
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateLensOption() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLensOptionPayload) => lensOptionsService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: LENS_OPTIONS_KEY }),
  });
}

export function useUpdateLensOption() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateLensOptionPayload }) =>
      lensOptionsService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: LENS_OPTIONS_KEY }),
  });
}

export function useDeleteLensOption() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => lensOptionsService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: LENS_OPTIONS_KEY }),
  });
}
