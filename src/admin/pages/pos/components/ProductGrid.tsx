import type { POSProduct } from "@/admin/services/pos.service";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: POSProduct[];
  isLoading: boolean;
  onAddToCart: (product: POSProduct) => void;
}

const GRID = "grid gap-3";
const GRID_STYLE = { gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))" } as const;

export function ProductGrid({ products, isLoading, onAddToCart }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className={GRID} style={GRID_STYLE}>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="h-[158px] animate-pulse rounded-xl border border-slate-200 bg-slate-50" />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center">
        <p className="text-sm text-slate-400">لا توجد نتائج</p>
      </div>
    );
  }

  return (
    <div className={GRID} style={GRID_STYLE}>
      {products.map(p => (
        <ProductCard key={p.id} product={p} onAdd={onAddToCart} />
      ))}
    </div>
  );
}