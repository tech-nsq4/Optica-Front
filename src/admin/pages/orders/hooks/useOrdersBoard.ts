import { useState, useMemo, useEffect } from "react";
import { useOrdersBoard as useOrdersBoardAPI } from "@/admin/hooks/useOrders";
import type { OrderStatus, GlassesOrder } from "..";

type Board = Record<OrderStatus, GlassesOrder[]>;

const EMPTY_BOARD: Board = {
  new: [],
  lab: [],
  quality: [],
  ready: [],
  delivered: [],
};

function apiStageToLocal(stage: string): OrderStatus {
  if (stage === "qc") return "quality";
  return stage as OrderStatus;
}

export function useOrdersBoard() {
  const [view, setView] = useState<"board" | "table">("table");
  const boardQuery = useOrdersBoardAPI();

  const liveBoard = useMemo<Board>(() => {
    const cols = boardQuery.data?.data?.columns;
    const result: Board = {
      new: [],
      lab: [],
      quality: [],
      ready: [],
      delivered: [],
    };
    if (!cols) return result;
    (Object.keys(cols) as string[]).forEach((stage) => {
      const localKey = apiStageToLocal(stage);
      result[localKey] = (cols[stage as keyof typeof cols].orders ?? []) as GlassesOrder[];
    });
    return result;
  }, [boardQuery.data]);

  // نقل محلي (optimistic) لحد ما توصل داتا جديدة من الـ API
  const [localMoves, setLocalMoves] = useState<Board | null>(null);
  const boardState: Board = localMoves ?? liveBoard ?? EMPTY_BOARD;

  function moveOrder(id: string, to: OrderStatus) {
    setLocalMoves((prev) => {
      const base = prev ?? liveBoard;
      const next: Board = { ...base };
      let moved: GlassesOrder | undefined;

      for (const col of Object.keys(next) as OrderStatus[]) {
        const found = next[col].find((o) => o.id === id);
        if (found) {
          moved = found;
          next[col] = next[col].filter((o) => o.id !== id);
          break;
        }
      }

      if (moved) next[to] = [...next[to], moved];
      return next;
    });
  }

  // لما توصل داتا جديدة من السيرفر نرجع للداتا الحقيقية
  useEffect(() => {
    setLocalMoves(null);
  }, [boardQuery.dataUpdatedAt]);

  const lateCount = boardQuery.data?.meta?.late_count ?? 0;
  const todayCount = boardQuery.data?.meta?.due_today_count ?? 0;

  return {
    view,
    setView,
    boardState,
    moveOrder,
    lateCount,
    todayCount,
    boardQuery,
  };
}
