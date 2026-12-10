import { Plus, Glasses, Eye, Package } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { POSProduct } from "@/admin/services/pos.service";

// prices from API are in halalas
const fmt = (n: number) =>
  (n / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const GENDER_LABEL: Record<string, string> = {
  men: "رجالي",
  women: "نسائي",
  unisex: "يونيسيكس",
  kids: "أطفال",
};

function iconFor(slug: string) {
  if (slug.includes("lens") || slug.includes("contact")) return Eye;
  if (slug.includes("access")) return Package;
  return Glasses;
}

interface Props {
  product: POSProduct;
  onAdd: (p: POSProduct) => void;
  onSetup: (p: POSProduct) => void;
}

export function ProductCard({ product, onAdd, onSetup: _onSetup }: Props) {
  const outOfStock = product.track_stock && product.branch_qty <= 0 && !product.made_to_order;
  const attrs = product.attributes ?? {};

  const sizeA = attrs.size_a as number | undefined;
  const bridge = attrs.bridge as number | undefined;
  const temple = attrs.temple as number | undefined;
  const sizeStr =
    [sizeA, bridge].filter(v => v != null).join("□") + (temple != null ? `-${temple}` : "");

  const color = attrs.color as string | undefined;
  const shape = attrs.shape as string | undefined;
  const material = attrs.material as string | undefined;
  const gender = attrs.gender as string | undefined;
  const genderLabel = gender ? (GENDER_LABEL[gender] ?? gender) : null;

  const specs = [color, shape, material, sizeStr || null, genderLabel].filter(Boolean).join(" · ");

  const Icon = iconFor(product.category.slug);
  const isLens = Icon === Eye;

  // stock pill
  const stock = !product.track_stock
    ? { text: "غير محدود", cls: "bg-slate-100 text-slate-500" }
    : outOfStock
    ? { text: "نفد", cls: "bg-red-50 text-red-600" }
    : { text: `${product.branch_qty} متوفر`, cls: "bg-indigo-50 text-indigo-700" };

  return (
    <div
      dir="rtl"
      onClick={() => !outOfStock && onAdd(product)}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition",
        outOfStock ? "cursor-not-allowed" : "cursor-pointer hover:border-indigo-400 hover:shadow-md"
      )}
    >
      {/* Icon header */}
      <div
        className={cn(
          "flex h-28 shrink-0 flex-col items-center justify-center gap-1.5",
          isLens ? "bg-indigo-50" : "bg-slate-100",
          outOfStock && "opacity-60"
        )}
      >
        <Icon className={cn("h-11 w-11", isLens ? "text-indigo-600" : "text-slate-500")} strokeWidth={1.5} />
        <span className="max-w-full truncate px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          {product.brand?.name ?? "—"}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2 p-4 text-right">
        {/* status + category */}
        <div className="flex items-center justify-between gap-2">
          <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-bold", stock.cls)}>
            {stock.text}
            {product.made_to_order && <span className="mr-1 text-amber-600">· بالطلب</span>}
          </span>
          <span className="truncate text-[11px] text-slate-400">
            {product.category.name_ar || product.category.name}
          </span>
        </div>

        {/* name + specs (fixed height so cards line up) */}
        <div>
          <p className="line-clamp-1 text-base font-bold text-slate-800">{product.name}</p>
          <p className="mt-0.5 line-clamp-2 min-h-[2rem] text-xs leading-4 text-slate-400">{specs || " "}</p>
        </div>

        {/* SKU + barcode */}
        <div
          className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2 font-mono text-[10px] text-slate-400"
          dir="ltr"
        >
          <span className="min-w-0 truncate" title={product.sku}>{product.sku}</span>
          {product.barcode && (
            <span className="min-w-0 truncate" title={product.barcode}>{product.barcode}</span>
          )}
        </div>

        {/* price + add — always pinned to the bottom */}
        <div className="mt-auto flex items-center justify-between pt-1">
          <p className={cn("text-lg font-extrabold", outOfStock ? "text-slate-400" : "text-slate-800")}>
            {fmt(product.price)} <span className="text-xs font-normal text-slate-400">ر.س</span>
          </p>
          <button
            onClick={e => { e.stopPropagation(); if (!outOfStock) onAdd(product); }}
            disabled={outOfStock}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 transition hover:bg-indigo-600 hover:text-white disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-300 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}