import type { OrderStatus, OrderColumn } from "../types";

export const ORDER_STEPS: OrderStatus[] = ["new", "lab", "quality", "ready", "delivered"];

export const ORDER_COLUMNS: OrderColumn[] = [
  { key: "new", label: "طلب جديد", count: 0 },
  { key: "lab", label: "في المعمل", count: 0 },
  { key: "quality", label: "الجودة والتركيب", count: 0 },
  { key: "ready", label: "جاهزة للتسليم", count: 0 },
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "طلب جديد",
  lab: "في المعمل",
  quality: "الجودة والتركيب",
  ready: "جاهزة للتسليم",
  delivered: "سُلِّمت",
};

export const STEPPER_LABELS = STATUS_LABEL;

export const NEXT_STAGE: Partial<Record<OrderStatus, OrderStatus>> = {
  new: "lab",
  lab: "quality",
  quality: "ready",
  ready: "delivered",
};

export const PREV_STAGE: Partial<Record<OrderStatus, OrderStatus>> = {
  lab: "new",
  quality: "lab",
  ready: "quality",
  delivered: "ready",
};

export const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  new: "في المعمل",
  lab: "الجودة والتركيب",
  quality: "جاهزة للتسليم",
  ready: "تسليم وتحصيل المتبقي",
};

export const PREV_LABEL: Partial<Record<OrderStatus, string>> = {
  lab: "إعادة لطلب جديد",
  quality: "إعادة للمعمل",
  ready: "إعادة للجودة",
  delivered: "إعادة لجاهزة",
};
