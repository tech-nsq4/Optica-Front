import { useNavigate, useParams } from "react-router-dom";
import { Check, Loader2 } from "lucide-react";
import { useAdminCategories } from "@/admin/hooks/useCategories";
import { useAdminBrands } from "@/admin/hooks/useBrands";
import { useAdminBranches } from "@/admin/hooks/useBranches";
import { useProduct, useUpdateProduct } from "@/admin/hooks/useInventory";
import { ApiError } from "@/shared/services/api";
import { useProductEditForm, useSkuGeneratorEdit } from "./hooks";
import { calculatePricing } from "./helpers";
import { buildUpdatePayload } from "./helpers/productEditHelpers";
import {
  EditPageHeader,
  EditCategorySection,
  EditIdentificationSection,
  FrameSpecsSection,
  PricingSection,
  StockAdjustmentSection,
  ErrorMessage,
  SectionCard,
  FieldLabel,
  TextInput,
} from "./components";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: productData, isLoading: productLoading } = useProduct(Number(id));
  const { mutate: updateProduct, isPending, error: updateError } = useUpdateProduct(Number(id));

  const { data: catData } = useAdminCategories();
  const { data: brandsData } = useAdminBrands({ active_only: true });
  const { data: branchesData } = useAdminBranches();

  const categories = catData?.data.categories ?? [];
  const brands = brandsData?.data.brands ?? [];
  const branches = branchesData?.data.branches ?? [];

  // Form state
  const form = useProductEditForm(productData);

  const selectedCategory = categories.find(c => c.id === form.categoryId) ?? null;
  const showFrameSpecs = ["frame", "sunglasses"].includes(selectedCategory?.slug ?? "");
  const showBrand = selectedCategory
    ? selectedCategory.requires_brand || showFrameSpecs
    : true;

  // SKU generator
  const handleGenerateSku = useSkuGeneratorEdit(
    form.categoryId,
    form.brandId,
    form.setSku,
    form.setSkuGenLoading,
    categories,
    brands
  );

  // حساب الهامش
  const { margin, profit, priceAfterVat, vatRate } = calculatePricing(
    form.price,
    form.cost,
    form.vatCategory
  );

  // ── الحفظ ─────────────────────────────────────────────────────────────────
  function handleSave() {
    if (!form.categoryId || !form.name.trim() || !form.sku.trim() || !form.price)
      return;

    form.setApiErrors({});

    const payload = buildUpdatePayload({
      categoryId: form.categoryId,
      brandId: form.brandId,
      name: form.name,
      sku: form.sku,
      barcode: form.barcode,
      price: form.price,
      cost: form.cost,
      vatCategory: form.vatCategory,
      reorderQty: form.reorderQty,
      sizeA: form.sizeA,
      bridge: form.bridge,
      temple: form.temple,
      color: form.color,
      material: form.material,
      shape: form.shape,
      gender: form.gender,
      stockAdjustments: form.stockAdjustments,
      showFrameSpecs,
    });

    updateProduct(payload as any, {
      onSuccess: () => navigate("/admin/inventory"),
      onError: err => {
        if (err instanceof ApiError && "errors" in err) {
          const errs = (err as ApiError & { errors: Record<string, string[]> })
            .errors;
          const flat: Record<string, string> = {};
          Object.entries(errs).forEach(([k, v]) => {
            flat[k] = Array.isArray(v) ? v[0] : String(v);
          });
          form.setApiErrors(flat);
        }
      },
    });
  }

  const errMsg = updateError instanceof Error ? updateError.message : "";
  const canSave =
    !!form.categoryId &&
    !!form.name.trim() &&
    !!form.sku.trim() &&
    !!form.price &&
    !isPending;

  if (productLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="p-6 w-full" dir="rtl">
      <EditPageHeader name={form.name} />

      <div className="space-y-5">
        {/* الفئة */}
        <EditCategorySection
          categoryId={form.categoryId}
          setCategoryId={form.setCategoryId}
          categories={categories}
        />

        {/* التعريف */}
        <EditIdentificationSection
          name={form.name}
          setName={form.setName}
          brandId={form.brandId}
          setBrandId={form.setBrandId}
          sku={form.sku}
          setSku={form.setSku}
          barcode={form.barcode}
          setBarcode={form.setBarcode}
          skuGenLoading={form.skuGenLoading}
          handleGenerateSku={handleGenerateSku}
          categoryId={form.categoryId}
          showBrand={showBrand}
          brands={brands}
        />

        {/* مواصفات الإطار */}
        {showFrameSpecs && (
          <FrameSpecsSection
            sizeA={form.sizeA}
            setSizeA={form.setSizeA}
            bridge={form.bridge}
            setBridge={form.setBridge}
            temple={form.temple}
            setTemple={form.setTemple}
            color={form.color}
            setColor={form.setColor}
            material={form.material}
            setMaterial={form.setMaterial}
            shape={form.shape}
            setShape={form.setShape}
            gender={form.gender}
            setGender={form.setGender}
          />
        )}

        {/* التكلفة والسعر */}
        <PricingSection
          cost={form.cost}
          setCost={form.setCost}
          price={form.price}
          setPrice={form.setPrice}
          vatCategory={form.vatCategory}
          setVatCategory={form.setVatCategory}
          margin={margin}
          profit={profit}
          priceAfterVat={priceAfterVat}
          vatRate={vatRate}
        />

        {/* حد إعادة الطلب */}
        <SectionCard
          label="المخزون"
          hint="حد إعادة الطلب. الرصيد يُعدَّل بالاستلام أو الجرد."
        >
          <div className="max-w-[200px]">
            <FieldLabel>حد إعادة الطلب لكل فرع</FieldLabel>
            <TextInput
              value={form.reorderQty}
              onChange={form.setReorderQty}
              placeholder="3"
              dir="ltr"
              type="number"
            />
          </div>
        </SectionCard>

        {/* الأرصدة في الفروع */}
        <StockAdjustmentSection
          branches={branches}
          productData={productData}
          stockAdjustments={form.stockAdjustments}
          setStockAdjustments={form.setStockAdjustments}
        />

        {/* خطأ API */}
        {errMsg && <ErrorMessage message={errMsg} errors={form.apiErrors} />}

        {/* Footer */}
        <div
          className="rounded-2xl bg-white px-6 py-4 flex items-center justify-between"
          style={{ boxShadow: SHADOW }}
        >
          <button
            type="button"
            onClick={() => navigate("/admin/inventory")}
            className="text-sm text-slate-500 hover:text-slate-700 transition cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-600 transition cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            حفظ التعديلات
          </button>
        </div>
      </div>
    </div>
  );
}
