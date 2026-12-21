import type { OrderStatus } from "../types";
import { ORDER_STEPS } from "../constants/stages";

export function localToApiStage(s: OrderStatus): string {
  return s === "quality" ? "qc" : s;
}

export function apiStageToLocal(raw: unknown): OrderStatus | undefined {
  if (typeof raw !== "string") return undefined;
  const v = raw === "qc" ? "quality" : raw;
  return (ORDER_STEPS as string[]).includes(v) ? (v as OrderStatus) : undefined;
}

export function getStage(order: unknown): unknown {
  if (!order || typeof order !== "object") return undefined;
  const o = order as { stage?: unknown; status?: unknown };
  return o.stage ?? o.status;
}
