export type OrderStatus = "new" | "lab" | "quality" | "ready" | "delivered";

export interface RxRow {
  eye: "OD" | "OS";
  sph: string;
  cyl: string;
  axis: string;
  add: string;
  va: string;
}

export interface OrderFrame {
  brand: string;
  model: string;
  sku: string;
  material: string;
  source: string;
  imageKey: string;
}

export interface OrderLens {
  brand: string;
  model: string;
  sku: string;
  coating: string;
  qty: string;
}

export interface OrderLog {
  status: OrderStatus;
  note: string;
  by: string;
  date: string;
  time: string;
  done: boolean;
}

export interface GlassesOrder {
  id: string;
  customer: string;
  customerPhone: string;
  customerTier: string;
  dueLabel: string;
  dueType: "future" | "today" | "past";
  lab: string;
  labRef?: string;
  labNote?: string;
  dueDate: string;
  brand: string;
  lensModel: string;
  power: string;
  total: number;
  deposit: number;
  insurance: number;
  remaining: number;
  time?: string;
  isLate?: boolean;
  frameImage?: string;
  invoiceRef: string;
  branch: string;
  createdDate: string;
  doctor: string;
  pd: string;
  prescriptionExaminedAt?: string;
  prescriptionTypeLabel?: string;
  prescriptionPdRight?: string;
  prescriptionPdLeft?: string;
  /** نوع العدسة المحفوظ وقت البيع (اسم نصي من الطلب نفسه) */
  lensType?: string;
  /** أسماء الطلاءات المحفوظة وقت البيع */
  coatingNames?: string[];
  tint?: string;
  pdRight?: string;
  pdLeft?: string;
  segRight?: string;
  segLeft?: string;
  /** ارتفاع التركيب القديم (نص واحد) للطلبات القديمة */
  segHeight?: string;
  /** store = من المحل، customer = إطار العميل */
  frameSource?: string;
  rx: RxRow[];
  frame: OrderFrame;
  lens: OrderLens;
  log: OrderLog[];
}

export interface OrderColumn {
  key: OrderStatus;
  label: string;
  count: number;
}
