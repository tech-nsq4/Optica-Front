import { useState, useMemo } from "react";
import { useDebounce } from "@/shared/hooks/useDebounce";
import type { POSProduct } from "@/admin/services/pos.service";
import type { CategoryTab } from "../types";

export function usePOSFilters(products: POSProduct[]) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [categorySlug, setCategorySlug] = useState("");

  const categoryTabs = useMemo<CategoryTab[]>(() => {
    const map = new Map<string, { label: string; count: number }>();
    for (const p of products) {
      const cur = map.get(p.category.slug);
      if (cur) cur.count++;
      else map.set(p.category.slug, { label: p.category.name_ar || p.category.name, count: 1 });
    }
    return [
      { slug: "", label: "الكل", count: products.length },
      ...Array.from(map.entries()).map(([slug, v]) => ({ slug, ...v })),
    ];
  }, [products]);

  const filtered = useMemo(
    () =>
      products.filter(p => {
        const matchCat = !categorySlug || p.category.slug === categorySlug;
        const q = search.toLowerCase();
        const matchSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.brand?.name ?? "").toLowerCase().includes(q) ||
          p.barcode.includes(q) ||
          p.sku.toLowerCase().includes(q);
        return matchCat && matchSearch;
      }),
    [products, categorySlug, search]
  );

  return {
    search,
    setSearch,
    debouncedSearch,
    categorySlug,
    setCategorySlug,
    categoryTabs,
    filtered,
  };
}
