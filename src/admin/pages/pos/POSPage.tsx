import { useState } from "react";
import { ShoppingCart, PauseCircle } from "lucide-react";
import { useAppStore } from "@/shared/store/useAppStore";
import { usePOSProducts, usePOSHolds } from "@/admin/hooks/usePOS";
import type { LabOrderFormSnapshot } from "@/admin/services/pos.service";
import { usePOSCart, usePOSFilters, usePOSHoldManagement } from "./hooks";
import { CatalogSection, InvoicePanel, PendingModal, BarcodeModal, HoldModal } from "./components";

// Export types for use in other files
export type { CartItem } from "./types";

// كروت المكونات الفرعية: بدون حدود، ظل خفيف، ومؤشر يد
const PAGE_STYLE = `
  .pos-page :is(div, section, article, aside)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]):not(:has(> input, > select)) {
    border: 0 !important;
    box-shadow: 0 8px 28px rgb(49 46 129 / 0.10) !important;
  }
  .pos-page button:not(:disabled), .pos-page select { cursor: pointer; }
`;

export function POSPage() {
  const adminUser = useAppStore(s => s.adminUser);
  const branchSession = useAppStore(s => s.branchSession);
  const selectedBranchId = useAppStore(s => s.selectedBranchId);

  const branchId =
    selectedBranchId ??
    branchSession?.working_branch?.id ??
    adminUser?.default_branch_id ??
    branchSession?.branches?.[0]?.id ??
    1;

  const [showPending, setShowPending] = useState(false);
  const [showBarcode, setShowBarcode] = useState(false);
  // لقطة فورم طلب التصنيع المرجّعة من سلة معلّقة (بتتصفّر بعد ما تتطبّق على الفورم)
  const [restoredDraft, setRestoredDraft] = useState<LabOrderFormSnapshot | null>(null);
  const [restoredSalespersonId, setRestoredSalespersonId] = useState<number | null | undefined>(undefined);

  const { cart, addToCart, decreaseFromCart, removeFromCart, clearCart, restoreCart } = usePOSCart();

  const { data: holdsData } = usePOSHolds(branchId);
  const holds = holdsData?.data.holds ?? [];

  const { data: productsData, isLoading } = usePOSProducts({ branch_id: branchId, q: "", category: "" });
  const products = productsData?.data.products ?? [];

  // Then filter them locally
  const { search, setSearch, categorySlug, setCategorySlug, categoryTabs, filtered } = usePOSFilters(products);

  const { showHoldModal, holdLabel, setHoldLabel, handleHold, saveHold, closeHoldModal, createHold } =
    usePOSHoldManagement(branchId, cart, clearCart);

  return (
    <div className="pos-page flex h-[calc(100vh-3.5rem)] overflow-hidden bg-white" dir="rtl">
      <style>{PAGE_STYLE}</style>

      {/* ── Catalog ── */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden p-4">
        <header className="relative mb-4 flex shrink-0 items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-bl from-indigo-600 via-indigo-900 to-slate-950 px-5 py-4 text-white">
          <div aria-hidden className="pointer-events-none absolute -left-10 -top-20 h-56 w-56 rounded-full bg-fuchsia-500/30 blur-3xl" />
          <div className="relative flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <ShoppingCart className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <h1 className="text-xl font-extrabold">نقطة البيع</h1>
              <p className="text-xs text-indigo-200">{cart.length} صنف في الفاتورة</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPending(true)}
            className="relative flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold ring-1 ring-white/20 transition hover:bg-white/20"
          >
            <PauseCircle className="h-4 w-4" aria-hidden />
            السلال المعلقة
            {holds.length > 0 && (
              <span className="rounded-full bg-amber-400 px-2 text-xs font-extrabold text-slate-900">{holds.length}</span>
            )}
          </button>
        </header>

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
      <div className="w-[340px] shrink-0 py-4 pl-4">
        <InvoicePanel
          cart={cart}
          branchId={branchId}
          onRemove={removeFromCart}
          onAdd={addToCart}
          onDecrease={decreaseFromCart}
          onClearCart={clearCart}
          onHold={handleHold}
          restoredDraft={restoredDraft}
          restoredSalespersonId={restoredSalespersonId}
          onDraftApplied={() => { setRestoredDraft(null); setRestoredSalespersonId(undefined); }}
        />
      </div>

      {/* ── Modals ── */}
      {showPending && (
        <PendingModal
          holds={holds}
          branchId={branchId}
          onClose={() => setShowPending(false)}
          onRestore={(items, draft, salespersonId) => {
            restoreCart(items);
            setRestoredDraft(draft ?? null);
            setRestoredSalespersonId(salespersonId);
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
