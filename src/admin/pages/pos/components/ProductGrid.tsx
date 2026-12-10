import type { POSProduct } from "@/admin/services/pos.service";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: POSProduct[];
  isLoading: boolean;
  onAddToCart: (product: POSProduct) => void;
}

export function ProductGrid({ products, isLoading, onAddToCart }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 animate-pulse">
            <div className="h-32 w-full bg-slate-200 rounded-lg mb-3" />
            <div className="h-4 bg-slate-200 rounded w-3/4 mb-2" />
            <div className="h-3 bg-slate-200 rounded w-1/2 mb-3" />
            <div className="flex justify-between items-center">
              <div className="h-6 bg-slate-200 rounded w-20" />
              <div className="h-8 bg-slate-200 rounded w-24" />
            </div>
          </div>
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
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map(p => (
        <ProductCard key={p.id} product={p} onAdd={onAddToCart} onSetup={() => {}} />
      ))}
    </div>
  );
}
