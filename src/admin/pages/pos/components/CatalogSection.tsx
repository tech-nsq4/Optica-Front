import { SearchBar } from "./SearchBar";
import { CategoryTabs } from "./CategoryTabs";
import { ProductGrid } from "./ProductGrid";
import type { POSProduct } from "@/admin/services/pos.service";
import type { CategoryTab } from "../types";

interface CatalogSectionProps {
  products: POSProduct[];
  isLoading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  categorySlug: string;
  onCategoryChange: (slug: string) => void;
  categoryTabs: CategoryTab[];
  onAddToCart: (product: POSProduct) => void;
  onShowBarcode: () => void;
  filteredCount: number;
}

export function CatalogSection({
  products,
  isLoading,
  search,
  onSearchChange,
  categorySlug,
  onCategoryChange,
  categoryTabs,
  onAddToCart,
  onShowBarcode,
  filteredCount,
}: CatalogSectionProps) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      {/* Header */}
      <div className="shrink-0 border-b border-slate-100 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-800">الأصناف المتاحة</h2>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
              {filteredCount}
            </span>
          </div>
          <SearchBar search={search} onSearchChange={onSearchChange} onShowBarcode={onShowBarcode} />
        </div>

        <CategoryTabs tabs={categoryTabs} activeSlug={categorySlug} onTabChange={onCategoryChange} />
      </div>

      {/* Products Grid */}
      <div className="flex-1 overflow-y-auto p-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-200">
        <ProductGrid products={products} isLoading={isLoading} onAddToCart={onAddToCart} />
      </div>
    </div>
  );
}
