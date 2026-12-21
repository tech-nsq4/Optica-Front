import { useState, useEffect, useCallback } from "react";
import { inventoryService } from "@/admin/services/inventory.service";

export function useProductEditForm(productData: any) {
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [brandId, setBrandId] = useState<number | null>(null);
  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [price, setPrice] = useState("");
  const [cost, setCost] = useState("");
  const [vatCategory, setVatCategory] = useState("S");
  const [reorderQty, setReorderQty] = useState("");

  // frame specs
  const [sizeA, setSizeA] = useState("");
  const [bridge, setBridge] = useState("");
  const [temple, setTemple] = useState("");
  const [color, setColor] = useState("");
  const [material, setMaterial] = useState("");
  const [shape, setShape] = useState("");
  const [gender, setGender] = useState("unisex");

  // stock adjustments
  const [stockAdjustments, setStockAdjustments] = useState<Record<number, string>>({});

  const [skuGenLoading, setSkuGenLoading] = useState(false);
  const [apiErrors, setApiErrors] = useState<Record<string, string>>({});
  const [initialized, setInitialized] = useState(false);

  // ── prefill من الـ API ───────────────────────────────────────────────────
  useEffect(() => {
    const p = productData?.data.product;
    if (!p || initialized) return;

    setCategoryId(p.category_id ?? null);
    setName(p.name ?? "");
    setBrandId(p.brand_id ?? null);
    setSku(p.sku ?? "");
    setBarcode(p.barcode ?? "");
    setPrice(p.price ? String(p.price / 100) : "");
    setCost(p.cost ? String(p.cost / 100) : "");
    setVatCategory(p.vat_category ?? "S");
    setReorderQty(p.min_stock ? String(p.min_stock) : "");

    const a = p.attributes ?? {};
    setSizeA(a.size_a ? String(a.size_a) : "");
    setBridge(a.bridge ? String(a.bridge) : "");
    setTemple(a.temple ? String(a.temple) : "");
    setColor(String(a.color ?? ""));
    setMaterial(String(a.material ?? ""));
    setShape(String(a.shape ?? ""));
    setGender(String(a.gender ?? "unisex"));

    // prefill stock adjustments
    const stockMap: Record<number, string> = {};
    (p.stock_by_branch ?? []).forEach((s: any) => {
      stockMap[s.branch_id] = String(s.qty);
    });
    setStockAdjustments(stockMap);

    setInitialized(true);
  }, [productData, initialized]);

  return {
    // State
    categoryId,
    name,
    brandId,
    sku,
    barcode,
    price,
    cost,
    vatCategory,
    reorderQty,
    sizeA,
    bridge,
    temple,
    color,
    material,
    shape,
    gender,
    stockAdjustments,
    skuGenLoading,
    apiErrors,
    initialized,

    // Setters
    setCategoryId,
    setName,
    setBrandId,
    setSku,
    setBarcode,
    setPrice,
    setCost,
    setVatCategory,
    setReorderQty,
    setSizeA,
    setBridge,
    setTemple,
    setColor,
    setMaterial,
    setShape,
    setGender,
    setStockAdjustments,
    setSkuGenLoading,
    setApiErrors,
  };
}

export function useSkuGeneratorEdit(
  categoryId: number | null,
  brandId: number | null,
  setSku: (v: string) => void,
  setSkuGenLoading: (v: boolean) => void,
  categories: any[],
  brands: any[]
) {
  const handleGenerateSku = useCallback(async () => {
    const selectedCategory = categories.find(c => c.id === categoryId);
    if (!selectedCategory) return;

    setSkuGenLoading(true);
    try {
      const res = await inventoryService.generateSku({
        category: selectedCategory.slug,
        brand_id: brandId ?? undefined,
      });
      setSku(res.data.sku);
    } catch {
      const brand = brands.find(b => b.id === brandId);
      const catMap: Record<string, string> = {
        frame: "FR",
        medical: "CL",
        contact: "CL",
        sunglasses: "SG",
        accessories: "AC",
        service: "SV",
      };
      const cat = catMap[selectedCategory.slug] ?? "PR";
      const brandStr = brand?.name
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase()
        .slice(0, 2);
      const prefix = brandStr ? `${cat}-${brandStr}` : cat;
      setSku(`${prefix}${Math.floor(Math.random() * 90000 + 10000)}`);
    } finally {
      setSkuGenLoading(false);
    }
  }, [categoryId, brandId, categories, brands, setSku, setSkuGenLoading]);

  return handleGenerateSku;
}
