import { useMemo } from "react";
import type { OrderStatus, GlassesOrder } from "..";

type Board = Record<OrderStatus, GlassesOrder[]>;

export function useFilteredOrders(
  boardState: Board,
  search: string,
  labFilter: string,
  lateOnly: boolean
) {
  const filteredBoard = useMemo<Board>(() => {
    const q = search.trim();
    const result: Board = { ...boardState };
    (Object.keys(result) as OrderStatus[]).forEach((col) => {
      result[col] = boardState[col].filter((o) => {
        const matchSearch =
          !q || (o.customer ?? "").includes(q) || (o.id ?? "").includes(q);
        const matchLab = labFilter === "all" || o.lab === labFilter;
        const matchLate = !lateOnly || o.isLate;
        return matchSearch && matchLab && matchLate;
      });
    });
    return result;
  }, [boardState, search, labFilter, lateOnly]);

  const tableOrders = useMemo(
    () =>
      (Object.keys(filteredBoard) as OrderStatus[]).flatMap((stage) =>
        filteredBoard[stage].map((order) => ({ ...order, stage }))
      ),
    [filteredBoard]
  );

  const totalCount = tableOrders.length;

  return { filteredBoard, tableOrders, totalCount };
}
