import { useState, useEffect, useCallback } from "react";
import { inventoryService } from "@/admin/services/inventory.service";

export interface ImageItem {
  file: File;
  url: string;
  primary: boolean;
}

export function useProductForm() {
  // ─── الفئة ────────────────────────────────────────────────────────────────
  const [categoryId, setCategoryId] = useState<number | null>(null);

  // ─── التعريف ──────────────────────────────────────────────────────────────
  const [name, setName] = useState("");
  const [brandId, setBrandId] = useState<number | null>(null);
  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [skuGenLoading, setSkuGenLoading] = useState(false);

  // ─── الصور ────────────────────────────────────────────────────────────────
  const [images, setImages] = useState<ImageItem[]>([]);

  // ─── مواصفات الإطار ───────────────────────────────────────────────────────
  const [sizeA, setSizeA] = useState("");
  const [bridge, setBridge] = useState("");
  const [temple, setTemple] = useState("");
  const [color, setColor] = useState("");
  const [material, setMaterial] = useState("");
  const [shape, setShape] = useState("");
  const [gender, setGender] = useState("unisex");

  // ─── التكلفة والسعر ───────────────────────────────────────────────────────
  const [price, setPrice] = useState("");
  const [cost, setCost] = useState("");
  const [vatCategory, setVatCategory] = useState("S"); // S = خاضع 15%

  // ─── الرصيد الافتتاحي ─────────────────────────────────────────────────────
  const [openingStock, setOpeningStock] = useState<Record<number, string>>({});
  const [reorderQty, setReorderQty] = useState("");

  // API errors
  const [apiErrors, setApiErrors] = useState<Record<string, string>>({});

  return {
    // State
    categoryId,
    name,
    brandId,
    sku,
    barcode,
    skuGenLoading,
    images,
    sizeA,
    bridge,
    temple,
    color,
    material,
    shape,
    gender,
    price,
    cost,
    vatCategory,
    openingStock,
    reorderQty,
    apiErrors,
    
    // Setters
    setCategoryId,
    setName,
    setBrandId,
    setSku,
    setBarcode,
    setSkuGenLoading,
    setImages,
    setSizeA,
    setBridge,
    setTemple,
    setColor,
    setMaterial,
    setShape,
    setGender,
    setPrice,
    setCost,
    setVatCategory,
    setOpeningStock,
    setReorderQty,
    setApiErrors,
  };
}

export function useSkuGenerator(
  categoryId: number | null,
  brandId: number | null,
  sku: string,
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
      const rand = Math.floor(Math.random() * 90000 + 10000);
      setSku(`${prefix}${rand}`);
    } finally {
      setSkuGenLoading(false);
    }
  }, [categoryId, brandId, categories, brands, setSku, setSkuGenLoading]);

  useEffect(() => {
    if (categoryId && !sku) handleGenerateSku();
  }, [categoryId, brandId]);

  return handleGenerateSku;
}
