import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fixedAssetsService } from "@/admin/services/fixedAssets.service";
import type {
  CreateFixedAssetPayload,
  DisposeFixedAssetPayload,
  FixedAssetReasonPayload,
  FixedAssetStatus,
} from "@/admin/services/fixedAssets.service";

const ASSETS_KEY = ["admin", "fixed-assets"] as const;
const DEPRECIATION_KEY = [...ASSETS_KEY, "depreciation"] as const;

export function useFixedAssets(
  params: { branch_id?: number; status?: FixedAssetStatus },
  enabled = true,
) {
  return useQuery({
    queryKey: [
      ...ASSETS_KEY,
      params.branch_id ?? "all-branches",
      params.status ?? "all",
    ],
    queryFn: () => fixedAssetsService.list(params),
    enabled,
    staleTime: 30_000,
  });
}

export function useFixedAssetDepreciationRuns(enabled = true) {
  return useQuery({
    queryKey: DEPRECIATION_KEY,
    queryFn: () => fixedAssetsService.depreciationRuns(),
    enabled,
    staleTime: 30_000,
  });
}

export function useFixedAssetDepreciationPreview(
  month: string,
  enabled = true,
) {
  return useQuery({
    queryKey: [...DEPRECIATION_KEY, "preview", month],
    queryFn: () => fixedAssetsService.previewDepreciation(month),
    enabled: enabled && /^\d{4}-\d{2}$/.test(month),
    staleTime: 0,
  });
}

function useInvalidateFixedAssets<TVariables, TResponse>(
  mutationFn: (variables: TVariables) => Promise<TResponse>,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ASSETS_KEY });
      client.invalidateQueries({ queryKey: DEPRECIATION_KEY });
      client.invalidateQueries({ queryKey: ["admin", "journal"] });
      client.invalidateQueries({ queryKey: ["admin", "treasury"] });
      client.invalidateQueries({ queryKey: ["admin", "reports"] });
    },
  });
}

export function useCreateFixedAsset() {
  return useInvalidateFixedAssets((payload: CreateFixedAssetPayload) =>
    fixedAssetsService.create(payload),
  );
}
export function useVoidFixedAsset() {
  return useInvalidateFixedAssets(
    ({ id, payload }: { id: number; payload: FixedAssetReasonPayload }) =>
      fixedAssetsService.void(id, payload),
  );
}
export function useDisposeFixedAsset() {
  return useInvalidateFixedAssets(
    ({ id, payload }: { id: number; payload: DisposeFixedAssetPayload }) =>
      fixedAssetsService.dispose(id, payload),
  );
}
export function useCancelFixedAssetDisposal() {
  return useInvalidateFixedAssets(
    ({ id, payload }: { id: number; payload: FixedAssetReasonPayload }) =>
      fixedAssetsService.cancelDisposal(id, payload),
  );
}
export function useRecordFixedAssetDepreciation() {
  return useInvalidateFixedAssets((month: string) =>
    fixedAssetsService.recordDepreciation(month),
  );
}
export function useCancelFixedAssetDepreciation() {
  return useInvalidateFixedAssets(
    ({ id, payload }: { id: number; payload: FixedAssetReasonPayload }) =>
      fixedAssetsService.cancelDepreciation(id, payload),
  );
}
