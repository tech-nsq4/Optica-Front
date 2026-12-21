export function buildUpdatePayload(form: {
  categoryId: number | null;
  brandId: number | null;
  name: string;
  sku: string;
  barcode: string;
  price: string;
  cost: string;
  vatCategory: string;
  reorderQty: string;
  sizeA: string;
  bridge: string;
  temple: string;
  color: string;
  material: string;
  shape: string;
  gender: string;
  stockAdjustments: Record<number, string>;
  showFrameSpecs: boolean;
}) {
  const {
    categoryId,
    brandId,
    name,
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
    showFrameSpecs,
  } = form;

  const priceNum = parseFloat(price) || 0;
  const costNum = parseFloat(cost) || 0;

  const attrs: Record<string, unknown> = {};
  if (showFrameSpecs) {
    if (sizeA) attrs.size_a = Number(sizeA);
    if (bridge) attrs.bridge = Number(bridge);
    if (temple) attrs.temple = Number(temple);
    if (color) attrs.color = color;
    if (material) attrs.material = material;
    if (shape) attrs.shape = shape;
  }
  if (gender && gender !== "unisex") attrs.gender = gender;

  // Build stock adjustments array
  const stockArray = Object.entries(stockAdjustments)
    .map(([branchId, qty]) => ({
      branch_id: Number(branchId),
      qty: parseInt(qty, 10) || 0,
    }))
    .filter(s => s.qty >= 0);

  return {
    category_id: categoryId,
    brand_id: brandId ?? undefined,
    name: name.trim(),
    sku: sku.trim(),
    barcode: barcode.trim() || undefined,
    price: Math.round(priceNum * 100),
    cost: costNum > 0 ? Math.round(costNum * 100) : undefined,
    vat_category: vatCategory,
    ...(reorderQty ? { min_stock: parseInt(reorderQty, 10) } : {}),
    attributes: Object.keys(attrs).length ? attrs : undefined,
    opening_stock: stockArray.length > 0 ? stockArray : undefined,
  };
}
