export function calculatePricing(price: string, cost: string, vatCategory: string) {
  const priceNum = parseFloat(price) || 0;
  const costNum = parseFloat(cost) || 0;

  const margin =
    priceNum > 0 && costNum > 0
      ? (((priceNum - costNum) / priceNum) * 100).toFixed(1)
      : null;

  const profit =
    priceNum > 0 && costNum > 0 ? (priceNum - costNum).toFixed(2) : null;

  const vatRate = vatCategory === "S" ? 0.15 : vatCategory === "Z" ? 0 : 0;
  const priceAfterVat =
    priceNum > 0 ? (priceNum * (1 + vatRate)).toFixed(2) : null;

  return { margin, profit, priceAfterVat, vatRate };
}

export function buildProductPayload(form: {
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
  openingStock: Record<number, string>;
  showFrameSpecs: boolean;
  branches: any[];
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
    openingStock,
    showFrameSpecs,
    branches,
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

  const stockEntries = branches
    .map(b => ({
      branch_id: Number(b.id),
      qty: parseInt(String(openingStock[b.id] ?? "0"), 10) || 0,
    }))
    .filter(s => s.qty > 0 && Number.isInteger(s.branch_id) && s.branch_id > 0);

  return {
    category_id: categoryId,
    brand_id: brandId ?? undefined,
    name: name.trim(),
    sku: sku.trim(),
    barcode: barcode.trim() || undefined,
    price: Math.round(priceNum * 100),
    cost: costNum > 0 ? Math.round(costNum * 100) : undefined,
    vat_category: vatCategory,
    track_stock: true,
    ...(reorderQty ? { min_stock: parseInt(reorderQty, 10) } : {}),
    attributes: Object.keys(attrs).length ? attrs : undefined,
    ...(stockEntries.length ? { opening_stock: stockEntries } : {}),
  };
}
