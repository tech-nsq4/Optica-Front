import { useNavigate } from "react-router-dom";
import { useAdminCategories } from "@/admin/hooks/useCategories";
import { useAdminBrands } from "@/admin/hooks/useBrands";
import { useAdminBranches } from "@/admin/hooks/useBranches";
import { useCreateProduct } from "@/admin/hooks/useInventory";
import { ApiError } from "@/shared/services/api";
import { useProductForm, useSkuGenerator } from "./hooks";
import { calculatePricing, buildProductPayload } from "./helpers";
import {
  PageHeader,
  PageFooter,
  ErrorMessage,
  ImagesSection,
  CategorySection,
  IdentificationSection,
  FrameSpecsSection,
  PricingSection,
  CostLogSection,
  StockSection,
  SectionCard,
} from "./components";

export function ProductNewPage() {
  const navigate = useNavigate();
  const { mutate: createProduct, isPending, error: createError } = useCreateProduct();

  // بيانات الـ lookups
  const { data: catData } = useAdminCategories();
  const { data: brandsData } = useAdminBrands({ active_only: true });
  const { data: branchesData } = useAdminBranches();

  const categories = catData?.data.categories ?? [];
  const brands = brandsData?.data.brands ?? [];
  const branches = branchesData?.data.branches ?? [];

  // Form state
  const form = useProductForm();
  const selectedCategory = categories.find(c => c.id === form.categoryId) ?? null;

  // SKU generator
  const handleGenerateSku = useSkuGenerator(
    form.categoryId,
    form.brandId,
    form.sku,
    form.setSku,
    form.setSkuGenLoading,
    categories,
    brands
  );

  // حساب هامش الربح
  const { margin, profit, priceAfterVat, vatRate } = calculatePricing(
    form.price,
    form.cost,
    form.vatCategory
  );

  // ─── الحفظ ────────────────────────────────────────────────────────────────
  function handleSave() {
    if (!form.categoryId || !form.name.trim() || !form.sku.trim() || !form.price)
      return;
    form.setApiErrors({});

    const payload = buildProductPayload({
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
      openingStock: form.openingStock,
      showFrameSpecs,
      branches,
    });

    createProduct(payload as any, {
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

  const errMsg = createError instanceof Error ? createError.message : "";
  const canSave =
    !!form.categoryId &&
    !!form.name.trim() &&
    !!form.sku.trim() &&
    !!form.price &&
    !isPending;

  // الفئات التي تظهر لها مواصفات الإطار
  const showFrameSpecs = ["frame", "sunglasses"].includes(
    selectedCategory?.slug ?? ""
  );
  const showBrand = selectedCategory
    ? selectedCategory.requires_brand || showFrameSpecs
    : true;

  return (
    <div className="p-6 w-full" dir="rtl">
      <PageHeader />

      <div className="space-y-5">
        {/* ── الفئة ────────────────────────────────────────────────────────── */}
        <CategorySection
          categoryId={form.categoryId}
          setCategoryId={form.setCategoryId}
          setSku={form.setSku}
          categories={categories}
        />

        {/* ── التعريف ──────────────────────────────────────────────────────── */}
        <IdentificationSection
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
          apiErrors={form.apiErrors}
        />

        {/* ── الصور ────────────────────────────────────────────────────────── */}
        <SectionCard
          label="الصور"
          hint="الصورة الأولى تظهر في نقطة البيع. صوِّر الإطار من الأمام على خلفية بيضاء. حتى 6 صور."
        >
          <ImagesSection images={form.images} onChange={form.setImages} />
        </SectionCard>

        {/* ── مواصفات الإطار ───────────────────────────────────────────────── */}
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

        {/* ── التكلفة والسعر ───────────────────────────────────────────────── */}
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

        {/* ── سجل التكلفة ───────────────────────────────────────────────────── */}
        <CostLogSection cost={form.cost} openingStock={form.openingStock} />

        {/* ── الرصيد الافتتاحي ─────────────────────────────────────────────── */}
        <StockSection
          branches={branches}
          openingStock={form.openingStock}
          setOpeningStock={form.setOpeningStock}
          reorderQty={form.reorderQty}
          setReorderQty={form.setReorderQty}
        />

        {/* ── خطأ API ──────────────────────────────────────────────────────── */}
        {errMsg && <ErrorMessage message={errMsg} errors={form.apiErrors} />}

        {/* ── Footer ───────────────────────────────────────────────────────── */}
        <PageFooter
          onCancel={() => navigate("/admin/inventory")}
          onSave={handleSave}
          canSave={canSave}
          isPending={isPending}
        />
      </div>
    </div>
  );
}
