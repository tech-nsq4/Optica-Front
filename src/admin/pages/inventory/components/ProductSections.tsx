import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import React from "react";
import {
  SectionCard,
  FieldLabel,
  TextInput,
  ChipSelect,
  SearchableSelect,
} from "./FormFields";

// ─── قسم الفئة ────────────────────────────────────────────────────────────────

export function CategorySection({
  categoryId,
  setCategoryId,
  setSku,
  categories,
}: {
  categoryId: number | null;
  setCategoryId: (v: number | null) => void;
  setSku: (v: string) => void;
  categories: any[];
}) {
  return (
    <SectionCard
      label="الفئة"
      hint="تحدد المواصفات المطلوبة وطريقة التعامل مع المخزون."
    >
      <ChipSelect
        value={String(categoryId ?? "")}
        onChange={v => {
          setCategoryId(v ? Number(v) : null);
          setSku("");
        }}
        options={categories.map(c => ({
          value: String(c.id),
          label: c.name_ar || c.name,
        }))}
      />
    </SectionCard>
  );
}

// ─── قسم التعريف ──────────────────────────────────────────────────────────────

export function IdentificationSection({
  name,
  setName,
  brandId,
  setBrandId,
  sku,
  setSku,
  barcode,
  setBarcode,
  skuGenLoading,
  handleGenerateSku,
  categoryId,
  showBrand,
  brands,
  apiErrors,
}: {
  name: string;
  setName: (v: string) => void;
  brandId: number | null;
  setBrandId: (v: number | null) => void;
  sku: string;
  setSku: (v: string) => void;
  barcode: string;
  setBarcode: (v: string) => void;
  skuGenLoading: boolean;
  handleGenerateSku: () => void;
  categoryId: number | null;
  showBrand: boolean;
  brands: any[];
  apiErrors: Record<string, string>;
}) {
  return (
    <SectionCard
      label="التعريف"
      hint="البيانات الأساسية للصنف. الاسم والـ SKU مطلوبان دائماً، والماركة اختيارية."
    >
      <div className="space-y-5">
        {/* الاسم والماركة */}
        <div className="grid grid-cols-2 gap-5">
          <div>
            <FieldLabel required>اسم الصنف</FieldLabel>
            <TextInput
              value={name}
              onChange={setName}
              placeholder="مثال: Ray-Ban Clubmaster RB3016"
            />
            {apiErrors.name && (
              <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {apiErrors.name}
              </p>
            )}
          </div>
          {showBrand && (
            <div>
              <FieldLabel>الماركة</FieldLabel>
              <SearchableSelect
                value={String(brandId ?? "")}
                onChange={v => setBrandId(v ? Number(v) : null)}
                options={[
                  { value: "", label: "بدون ماركة" },
                  ...brands.map(b => ({ value: String(b.id), label: b.name })),
                ]}
                placeholder="اختر الماركة…"
              />
              {apiErrors.brand_id && (
                <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> {apiErrors.brand_id}
                </p>
              )}
            </div>
          )}
        </div>

        {/* SKU والباركود */}
        <div className="grid grid-cols-2 gap-5">
          <div>
            <FieldLabel required>SKU (كود الصنف)</FieldLabel>
            <div className="relative">
              <TextInput
                value={sku}
                onChange={setSku}
                placeholder="FR-RB5154"
                dir="ltr"
              />
              <button
                type="button"
                onClick={handleGenerateSku}
                disabled={!categoryId || skuGenLoading}
                title="توليد SKU تلقائي"
                className={cn(
                  "absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center",
                  "rounded-lg text-slate-400 hover:bg-indigo-100 hover:text-indigo-600 transition cursor-pointer",
                  (!categoryId || skuGenLoading) &&
                    "opacity-40 cursor-not-allowed"
                )}
              >
                {skuGenLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
              <span className="inline-block h-1 w-1 rounded-full bg-slate-300"></span>
              يُولَّد تلقائياً حسب الفئة والماركة، ويمكن تعديله يدوياً
            </p>
            {apiErrors.sku && (
              <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {apiErrors.sku}
              </p>
            )}
          </div>
          <div>
            <FieldLabel>الباركود</FieldLabel>
            <TextInput
              value={barcode}
              onChange={setBarcode}
              placeholder="8056597152468"
              dir="ltr"
            />
            <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
              <span className="inline-block h-1 w-1 rounded-full bg-slate-300"></span>
              الرقم الموجود على عبوة المنتج (اختياري)
            </p>
            {apiErrors.barcode && (
              <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {apiErrors.barcode}
              </p>
            )}
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

// ─── قسم مواصفات الإطار ───────────────────────────────────────────────────────

export function FrameSpecsSection({
  sizeA,
  setSizeA,
  bridge,
  setBridge,
  temple,
  setTemple,
  color,
  setColor,
  material,
  setMaterial,
  shape,
  setShape,
  gender,
  setGender,
}: {
  sizeA: string;
  setSizeA: (v: string) => void;
  bridge: string;
  setBridge: (v: string) => void;
  temple: string;
  setTemple: (v: string) => void;
  color: string;
  setColor: (v: string) => void;
  material: string;
  setMaterial: (v: string) => void;
  shape: string;
  setShape: (v: string) => void;
  gender: string;
  setGender: (v: string) => void;
}) {
  return (
    <SectionCard
      label="مواصفات الإطار"
      hint="المقاس تكتب كما على ذراع الإطار: العدسة □ الجسر – الذراع."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <FieldLabel>A (mm)</FieldLabel>
            <TextInput
              value={sizeA}
              onChange={setSizeA}
              placeholder="51"
              dir="ltr"
              type="number"
            />
          </div>
          <div>
            <FieldLabel>DBL (mm) الجسر</FieldLabel>
            <TextInput
              value={bridge}
              onChange={setBridge}
              placeholder="21"
              dir="ltr"
              type="number"
            />
          </div>
          <div>
            <FieldLabel>الذراع (mm)</FieldLabel>
            <TextInput
              value={temple}
              onChange={setTemple}
              placeholder="145"
              dir="ltr"
              type="number"
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <FieldLabel>اللون</FieldLabel>
            <TextInput value={color} onChange={setColor} placeholder="أسود / ذهبي" />
          </div>
          <div>
            <FieldLabel>الخامة</FieldLabel>
            <SearchableSelect
              value={material}
              onChange={setMaterial}
              options={[
                { value: "", label: "—" },
                { value: "أسيتيت", label: "أسيتيت" },
                { value: "أسيتيت ومعدن", label: "أسيتيت ومعدن" },
                { value: "معدن", label: "معدن" },
                { value: "تيتانيوم", label: "تيتانيوم" },
                { value: "كربون", label: "كربون" },
                { value: "نايلون / TR90", label: "نايلون / TR90" },
                { value: "خشب", label: "خشب" },
              ]}
              placeholder="اختر الخامة…"
            />
          </div>
          <div>
            <FieldLabel>الشكل</FieldLabel>
            <SearchableSelect
              value={shape}
              onChange={setShape}
              options={[
                { value: "", label: "—" },
                { value: "Browline", label: "Browline" },
                { value: "Aviator", label: "Aviator" },
                { value: "Wayfarer", label: "Wayfarer" },
                { value: "Round", label: "Round" },
                { value: "Cat Eye", label: "Cat Eye" },
                { value: "Rectangle", label: "Rectangle" },
                { value: "Oval", label: "Oval" },
                { value: "Geometric", label: "Geometric" },
                { value: "Oversized", label: "Oversized" },
              ]}
              placeholder="اختر الشكل…"
            />
          </div>
        </div>
        <div>
          <FieldLabel>الفئة العمرية</FieldLabel>
          <div className="flex items-center gap-2">
            {[
              { v: "men", l: "رجالي" },
              { v: "women", l: "نسائي" },
              { v: "unisex", l: "للجنسين" },
              { v: "kids", l: "أطفال" },
            ].map(g => (
              <button
                key={g.v}
                type="button"
                onClick={() => setGender(g.v)}
                className={cn(
                  "rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer border",
                  gender === g.v
                    ? "bg-teal-700 text-white border-teal-700"
                    : "bg-slate-50 text-slate-500 border-slate-200 hover:border-teal-400"
                )}
              >
                {g.l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

// ─── قسم التكلفة والسعر ───────────────────────────────────────────────────────

export function PricingSection({
  cost,
  setCost,
  price,
  setPrice,
  vatCategory,
  setVatCategory,
  margin,
  profit,
  priceAfterVat,
  vatRate,
}: {
  cost: string;
  setCost: (v: string) => void;
  price: string;
  setPrice: (v: string) => void;
  vatCategory: string;
  setVatCategory: (v: string) => void;
  margin: string | null;
  profit: string | null;
  priceAfterVat: string | null;
  vatRate: number;
}) {
  return (
    <SectionCard
      label="التكلفة والسعر"
      hint="الأسعار بدون ضريبة. تكلفة الشراء لا تظهر للكاشير ولا على الفاتورة."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <FieldLabel>تكلفة الوحدة</FieldLabel>
            <div className="relative">
              <TextInput
                value={cost}
                onChange={setCost}
                placeholder="0.00"
                dir="ltr"
                type="number"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                ر.س
              </span>
            </div>
          </div>
          <div>
            <FieldLabel required>سعر البيع</FieldLabel>
            <div className="relative">
              <TextInput
                value={price}
                onChange={setPrice}
                placeholder="0.00"
                dir="ltr"
                type="number"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                ر.س
              </span>
            </div>
          </div>
          <div>
            <FieldLabel>فئة الضريبة</FieldLabel>
            <SearchableSelect
              value={vatCategory}
              onChange={setVatCategory}
              options={[
                { value: "S", label: "خاضع %15 (S)" },
                { value: "Z", label: "صفري %0 (Z)" },
                { value: "E", label: "معفى (E)" },
              ]}
            />
          </div>
        </div>
        {/* ملخص الربحية */}
        {margin !== null && profit !== null && (
          <div className="rounded-xl bg-slate-50 border border-slate-100 px-5 py-3 text-sm text-slate-600 flex flex-wrap gap-6">
            <span>
              هامش الربح <strong className="text-slate-800">{margin}%</strong>
            </span>
            <span>
              ربح القطعة <strong className="text-slate-800">{profit} ر.س</strong>
            </span>
            {priceAfterVat && vatRate > 0 && (
              <span>
                السعر شامل الضريبة{" "}
                <strong className="text-slate-800">{priceAfterVat} ر.س</strong>
              </span>
            )}
          </div>
        )}
      </div>
    </SectionCard>
  );
}

// ─── قسم الرصيد الافتتاحي ─────────────────────────────────────────────────────

export function StockSection({
  branches,
  openingStock,
  setOpeningStock,
  reorderQty,
  setReorderQty,
}: {
  branches: any[];
  openingStock: Record<number, string>;
  setOpeningStock: React.Dispatch<React.SetStateAction<Record<number, string>>>;
  reorderQty: string;
  setReorderQty: (v: string) => void;
}) {
  return (
    <SectionCard
      label="الرصيد الافتتاحي"
      hint='يُسجَّل كحركة "رصيد افتتاحي". بعد الحفظ لا يُعدَّل إلا بالاستلام أو الجرد.'
    >
      <div className="space-y-4">
        {branches.length === 0 ? (
          <p className="text-xs text-slate-400">جاري تحميل الفروع…</p>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {branches.map(b => (
              <div key={b.id}>
                <FieldLabel>{b.name}</FieldLabel>
                <TextInput
                  value={openingStock[b.id] ?? ""}
                  onChange={v =>
                    setOpeningStock(prev => ({ ...prev, [b.id]: v }))
                  }
                  placeholder="0"
                  dir="ltr"
                  type="number"
                />
              </div>
            ))}
          </div>
        )}
        <div className="max-w-[200px]">
          <FieldLabel>حد إعادة الطلب لكل فرع</FieldLabel>
          <TextInput
            value={reorderQty}
            onChange={setReorderQty}
            placeholder="3"
            dir="ltr"
            type="number"
          />
        </div>
      </div>
    </SectionCard>
  );
}
