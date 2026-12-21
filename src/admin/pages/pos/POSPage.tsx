import { useState } from "react";
import { useAppStore } from "@/shared/store/useAppStore";
import { usePOSProducts, usePOSHolds } from "@/admin/hooks/usePOS";
import { usePOSCart, usePOSFilters, usePOSHoldManagement } from "./hooks";
import {
  POSHeader,
  CatalogSection,
  InvoicePanel,
  PendingModal,
  BarcodeModal,
  HoldModal,
} from "./components";

// Export types for use in other files
export type { CartItem } from "./types";

export function POSPage() {
  const adminUser = useAppStore(s => s.adminUser);
  const selectedBranchId = useAppStore(s => s.selectedBranchId);
  // استخدم الفرع المختار من الهيدر أولاً، وإذا مش موجود ارجع للفرع الافتراضي للمستخدم
  const branchId = selectedBranchId ?? adminUser?.default_branch_id ?? 1;

  const [showPending, setShowPending] = useState(false);
  const [showBarcode, setShowBarcode] = useState(false);

  const { cart, addToCart, decreaseFromCart, removeFromCart, clearCart, restoreCart } = usePOSCart();

  const { data: holdsData } = usePOSHolds(branchId);
  const holds = holdsData?.data.holds ?? [];

  const { data: productsData, isLoading } = usePOSProducts({
    branch_id: branchId,
    q: "",
    category: "",
  });
  const products = productsData?.data.products ?? [];

  // Then filter them locally
  const {
    search,
    setSearch,
    categorySlug,
    setCategorySlug,
    categoryTabs,
    filtered,
  } = usePOSFilters(products);

  const {
    showHoldModal,
    holdLabel,
    setHoldLabel,
    handleHold,
    saveHold,
    closeHoldModal,
    createHold,
  } = usePOSHoldManagement(branchId, cart, clearCart);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden bg-[#f7f9f9]" dir="rtl">
      {/* ── Catalog ── */}
      <div className="flex flex-1 flex-col overflow-hidden p-5">
        <POSHeader holdsCount={holds.length} onShowPending={() => setShowPending(true)} />

        <CatalogSection
          products={filtered}
          isLoading={isLoading}
          search={search}
          onSearchChange={setSearch}
          categorySlug={categorySlug}
          onCategoryChange={setCategorySlug}
          categoryTabs={categoryTabs}
          onAddToCart={addToCart}
          onShowBarcode={() => setShowBarcode(true)}
          filteredCount={filtered.length}
        />
      </div>

      {/* ── Current sale ── */}
      <div className="w-[340px] shrink-0 py-5 pl-5">
        <InvoicePanel
          cart={cart}
          branchId={branchId}
          onRemove={removeFromCart}
          onAdd={addToCart}
          onDecrease={decreaseFromCart}
          onClearCart={clearCart}
          onHold={handleHold}
        />
      </div>

      {/* ── Modals ── */}
      {showPending && (
        <PendingModal
          holds={holds}
          branchId={branchId}
          onClose={() => setShowPending(false)}
          onRestore={items => {
            restoreCart(items);
            setShowPending(false);
          }}
        />
      )}

      {showBarcode && (
        <BarcodeModal
          onClose={() => setShowBarcode(false)}
          onScan={code => {
            setSearch(code);
            setShowBarcode(false);
          }}
        />
      )}

      <HoldModal
        isOpen={showHoldModal}
        holdLabel={holdLabel}
        onLabelChange={setHoldLabel}
        onSave={saveHold}
        onClose={closeHoldModal}
        isSaving={createHold.isPending}
        error={createHold.isError ? (createHold.error as Error)?.message ?? "تعذر حفظ السلة" : undefined}
      />
    </div>
  );
}