import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ordersService,
  type UpdateStagePayload,
  type NotifyPayload,
  type DeliverPayload,
} from "@/admin/services/orders.service";
import { normalizeOrder } from "@/admin/pages/orders/utils/normalizeOrder";
import { useBranchContext } from "./useBranchContext";

const KEY = ["admin", "orders"] as const;
const LABS_KEY = ["admin", "labs"] as const;

// ─── Labs ─────────────────────────────────────────────────────────────────────

export function useLabs() {
  return useQuery({
    queryKey: LABS_KEY,
    queryFn: () => ordersService.labs(),
    staleTime: 1000 * 60 * 10, // labs don't change often
  });
}

// ─── Board ────────────────────────────────────────────────────────────────────

export function useOrdersBoard() {
  const branchId = useBranchContext();
  
  return useQuery({
    queryKey: [...KEY, "board", branchId],
    queryFn: async () => {
      const response = await ordersService.board(branchId ?? undefined);
      
      // Normalize all orders in each column
      if (response?.data?.columns) {
        Object.keys(response.data.columns).forEach((stage) => {
          const column = response.data.columns[stage as keyof typeof response.data.columns];
          if (column?.orders && Array.isArray(column.orders)) {
            column.orders = column.orders.map((order: unknown) => normalizeOrder(order as object));
          }
        });
      }
      
      return response;
    },
    enabled: !!branchId,
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60, // auto-refresh every minute
  });
}

// ─── Single order ─────────────────────────────────────────────────────────────

export function useOrder(orderId: number | string | undefined) {
  return useQuery({
    queryKey: [...KEY, orderId],
    queryFn: async () => {
      const response = await ordersService.get(orderId!);
      
      // Normalize the order data
      if (response?.data?.order) {
        response.data.order = normalizeOrder(response.data.order as object);
      }
      
      return response;
    },
    enabled: orderId !== undefined && orderId !== "",
    staleTime: 1000 * 30,
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useUpdateOrderStage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderId,
      payload,
    }: {
      orderId: number | string;
      payload: UpdateStagePayload;
    }) => ordersService.updateStage(orderId, payload),
    onSuccess: async (_data, variables) => {
      // Invalidate board and the specific order
      await Promise.all([
        qc.invalidateQueries({ queryKey: [...KEY, "board"] }),
        qc.invalidateQueries({ queryKey: [...KEY, variables.orderId] }),
      ]);
    },
  });
}

export function useNotifyOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderId,
      payload,
    }: {
      orderId: number | string;
      payload?: NotifyPayload;
    }) => ordersService.notify(orderId, payload),
    onSuccess: async (_data, variables) => {
      await qc.invalidateQueries({ queryKey: [...KEY, variables.orderId] });
    },
  });
}

export function useDeliverOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      orderId,
      payload,
    }: {
      orderId: number | string;
      payload?: DeliverPayload;
    }) => ordersService.deliver(orderId, payload),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: [...KEY, "board"] }),
        qc.invalidateQueries({ queryKey: [...KEY, variables.orderId] }),
      ]);
    },
  });
}
