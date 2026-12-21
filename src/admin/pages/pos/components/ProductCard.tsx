import { Plus, Glasses, Eye, Package, CircleDot, Sun } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { POSProduct } from "@/admin/services/pos.service";

// prices from API are in halalas
const fmt = (n: number) =>
  (n / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const GENDER_LABEL: Record<string, string> = {
  men: "رجالي", women: "نسائي", unisex: "يونيسيكس", kids: "أطفال",
};

/** لون وأيقونة مميزة لكل نوع منتج */
const THEMES = {
  frame:   { icon: Glasses,   bg: "from-indigo-50 to-violet-100", ic: "text-indigo-500" },
  sun:     { icon: Sun,       bg: "from-amber-50 to-orange-100",  ic: "text-amber-500" },
  lens:    { icon: Eye,       bg: "from-sky-50 to-cyan-100",      ic: "text-sky-500" },
  contact: { icon: CircleDot, bg: "from-teal-50 to-emerald-100",  ic: "text-teal-500" },
  acc:     { icon: Package,   bg: "from-slate-100 to-slate-200",  ic: "text-slate-500" },
} as const;

function kindOf(slug: string): keyof typeof THEMES {
  if (slug.includes("contact")) return "contact";
  if (slug.includes("sun")) return "sun";
  if (slug.includes("lens")) return "lens";
  if (slug.includes("access")) return "acc";
  return "frame";
}

interface Props {
  product: POSProduct;
  onAdd: (p: POSProduct) => void;
  onSetup?: (p: POSProduct) => void;
}

export function ProductCard({ product, onAdd }: Props) {
  const outOfStock = product.track_stock && product.branch_qty <= 0 && !product.made_to_order;
  const a = product.attributes ?? {};

  const size =
    [a.size_a, a.bridge].filter(v => v != null).join("□") + (a.temple != null ? `-${a.temple}` : "");
  const gender = a.gender ? (GENDER_LABEL[a.gender as string] ?? (a.gender as string)) : null;
  const specs = [a.color, a.shape, a.material, size || null, gender].filter(Boolean).join(" · ");

  const theme = THEMES[kindOf(product.category.slug)];
  const Icon = theme.icon;
  const q = product.branch_qty;

  const stock = !product.track_stock
    ? { t: "غير محدود", c: "text-slate-600", d: "bg-slate-400" }
    : outOfStock
    ? { t: "نفد", c: "text-red-600", d: "bg-red-500" }
    : q <= 3
    ? { t: `${q} متبقي`, c: "text-amber-700", d: "bg-amber-500" }
    : { t: `${q} متوفر`, c: "text-emerald-700", d: "bg-emerald-500" };

  return (
    <div
      dir="rtl"
      onClick={() => !outOfStock && onAdd(product)}
      className={cn(
        "group flex flex-col rounded-2xl bg-white p-2 shadow-[0_2px_4px_rgba(15,23,42,.04),0_10px_28px_-10px_rgba(15,23,42,.14)] transition duration-200",
        outOfStock
          ? "cursor-not-allowed"
          : "cursor-pointer hover:-translate-y-1 hover:shadow-[0_4px_8px_rgba(15,23,42,.05),0_24px_44px_-14px_rgba(79,70,229,.32)] active:scale-[.98]"
      )}
    >
      {/* ── المنطقة العلوية الملوّنة ── */}
      <div className="relative h-[92px] overflow-hidden rounded-xl">
        <div className={cn("absolute inset-0 bg-gradient-to-br", theme.bg, outOfStock && "grayscale")} />
        <Icon
          strokeWidth={1.2}
          className={cn("pointer-events-none absolute -bottom-5 -left-3 h-24 w-24 -rotate-12 opacity-[.15]", theme.ic, outOfStock && "grayscale")}
        />
        <span className={cn("absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 shadow-sm backdrop-blur", outOfStock && "opacity-50")}>
          <Icon className={cn("h-6 w-6", outOfStock ? "text-slate-400" : theme.ic)} strokeWidth={1.6} />
        </span>

        <span className="absolute right-2 top-2 max-w-[58%] truncate rounded-md bg-white/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 backdrop-blur">
          {product.brand?.name ?? product.category.name_ar ?? "—"}
        </span>
        <span className={cn("absolute left-2 top-2 flex items-center gap-1 rounded-md bg-white/85 px-2 py-0.5 text-[10px] font-bold backdrop-blur", stock.c)}>
          <span className={cn("h-1.5 w-1.5 rounded-full", stock.d)} />
          {stock.t}
        </span>
        {product.made_to_order && (
          <span className="absolute bottom-2 right-2 rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">بالطلب</span>
        )}
      </div>

      {/* ── التفاصيل ── */}
      <div className="flex flex-1 flex-col px-2 pb-1 pt-3">
        <p className="line-clamp-1 text-sm font-bold text-slate-900" title={product.name}>{product.name}</p>
        <p className="mt-0.5 line-clamp-1 min-h-4 text-xs text-slate-500">{specs || product.category.name_ar}</p>

        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="font-mono text-[10px] text-slate-400" dir="ltr" title={product.barcode || product.sku}>
              {product.sku}
            </p>
            <p className={cn("text-lg font-extrabold leading-tight", outOfStock ? "text-slate-400" : "text-slate-900")}>
              {fmt(product.price)} <span className="text-[11px] font-medium text-slate-400">ر.س</span>
            </p>
          </div>
          <button
            onClick={e => { e.stopPropagation(); if (!outOfStock) onAdd(product); }}
            disabled={outOfStock}
            aria-label={`إضافة ${product.name}`}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-white transition duration-200 group-hover:bg-indigo-600 hover:scale-110 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-300 disabled:hover:scale-100"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}