import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { vatReturnsService } from "@/admin/services/vatReturns.service";
import type { PayVatReturnPayload } from "@/admin/services/vatReturns.service";

const KEY = ["admin", "journal", "vat-returns"] as const;

export function useVatReturns(enabled = true) {
  return useQuery({
    queryKey: KEY,
    queryFn: () => vatReturnsService.list(),
    enabled,
    staleTime: 30_000,
  });
}

export function useVatReturnPreview(periodTo: string, enabled = true) {
  return useQuery({
    queryKey: [...KEY, "preview", periodTo],
    queryFn: () => vatReturnsService.preview(periodTo),
    enabled: enabled && /^\d{4}-\d{2}-\d{2}$/.test(periodTo),
    staleTime: 0,
  });
}

function useVatReturnMutation<TVariables>(
  mutationFn: (
    variables: TVariables,
  ) => ReturnType<typeof vatReturnsService.close>,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: KEY });
      client.invalidateQueries({ queryKey: ["admin", "treasury"] });
      client.invalidateQueries({ queryKey: ["admin", "journal"] });
      client.invalidateQueries({ queryKey: ["admin", "reports"] });
    },
  });
}

export function useCloseVatReturn() {
  return useVatReturnMutation((periodTo: string) =>
    vatReturnsService.close(periodTo),
  );
}
export function usePayVatReturn() {
  return useVatReturnMutation(
    ({ id, payload }: { id: number; payload: PayVatReturnPayload }) =>
      vatReturnsService.pay(id, payload),
  );
}
export function useCancelVatReturn() {
  return useVatReturnMutation(
    ({ id, reason }: { id: number; reason: string }) =>
      vatReturnsService.cancel(id, reason),
  );
}
