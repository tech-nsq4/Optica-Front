import type { POSProduct } from "@/admin/services/pos.service";

export interface CartItem {
  product: POSProduct;
  qty: number;
}

export interface CategoryTab {
  slug: string;
  label: string;
  count: number;
}
