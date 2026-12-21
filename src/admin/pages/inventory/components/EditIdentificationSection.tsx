import { Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SectionCard, FieldLabel, TextInput, SearchableSelect } from "./FormFields";

export function EditIdentificationSection({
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
}) {
  return (
    <SectionCard label="التعريف" hint="">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel required>اسم الصنف</FieldLabel>
            <TextInput
              value={name}
              onChange={setName}
              placeholder="مثال: كلوب ماستر"
            />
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
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel required>SKU</FieldLabel>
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
                title="توليد SKU جديد"
                className={cn(
                  "absolute left-2 top-1/2 -translate-y-1/2 h-7 w-7 flex items-center justify-center",
                  "rounded-lg text-slate-400 hover:bg-slate-100 hover:text-indigo-500 transition cursor-pointer",
                  (!categoryId || skuGenLoading) && "opacity-40 cursor-not-allowed"
                )}
              >
                {skuGenLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
          <div>
            <FieldLabel>الباركود</FieldLabel>
            <TextInput
              value={barcode}
              onChange={setBarcode}
              placeholder="8056597152468"
              dir="ltr"
            />
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
