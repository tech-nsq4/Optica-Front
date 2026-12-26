import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Loader2, Search, X, PackageSearch,
  Plus, ChevronRight, ChevronLeft, Pencil,
  Upload,
  Coins,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useInventory } from "@/admin/hooks/useInventory";
import { useAdminBranches } from "@/admin/hooks/useBranches";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useAppStore } from "@/shared/store/useAppStore";
import type { InventoryProduct } from "@/admin/services/inventory.service";
import { useUnknownCostProducts } from "@/admin/hooks/useProductCostAssignments";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const sar = (n: number) =>
  (n / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const sarBig = (n: number) =>
  (n / 100).toLocaleString("en-US", { maximumFractionDigits: 0 });

function attrSummary(p: InventoryProduct) {
  const a = p.attributes ?? {};
  const parts: string[] = [];
  if (a.size_a && a.bridge && a.temple) parts.push(`${a.size_a}□${a.bridge}-${a.temple}`);
  if (a.color)    parts.push(String(a.color));
  if (a.material) parts.push(String(a.material));
  return parts.join(" · ");
}

// ─── Category tabs ────────────────────────────────────────────────────────────

const CATEGORY_TABS = [
  { slug: "",            label: "الكل" },
  { slug: "frame",       label: "إطارات" },
  { slug: "lens",        label: "عدسات طبية" },
  { slug: "contact",     label: "عدسات لاصقة" },
  { slug: "sunglass",    label: "نظارات شمسية" },
  { slug: "accessories", label: "إكسسوارات" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export function InventoryPage() {
  const navigate = useNavigate();
  const { data: branchesData } = useAdminBranches();
  const canImport = useHasPermission("import.products");
  const canManageInventory = useHasPermission("inventory.manage");
  const canViewCost = useHasPermission("inventory.view_cost");
  const adminUser = useAppStore((s) => s.adminUser);
  const branchSession = useAppStore((s) => s.branchSession);
  const canAssignUnknownCost = canManageInventory && canViewCost &&
    (adminUser?.role?.is_owner === true || branchSession?.all_branches === true || branchSession?.is_system_admin === true);
  const unknownCostQuery = useUnknownCostProducts(canAssignUnknownCost);

  const [searchInput, setSearchInput] = useState("");
  const [search,      setSearch]      = useState("");
  const [categoryTab, setCategoryTab] = useState("");
  const [lowOnly,     setLowOnly]     = useState(false);
  const [page,        setPage]        = useState(1);
  // نحتفظ بالـ branches بعد ما تيجي أول مرة
  const [cachedBranches, setCachedBranches] = useState<{id: number; code: string; name: string}[]>([]);

  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const params = useMemo(() => ({
    q:   search  || undefined,
    low: lowOnly ? 1 : undefined,
    page: page > 1 ? page : undefined,
  }), [search, lowOnly, page]);

  const { data, isLoading, isFetching } = useInventory(params);
  const summary    = data?.data.summary;
  const products   = useMemo(() => data?.data.products ?? [], [data?.data.products]);
  const meta       = data?.meta;
  const totalPages = meta?.last_page ?? 1;

  // كل ما الـ inventory response بييجي بـ branches، نحدّث الـ cache
  useEffect(() => {
    const incoming = data?.data.branches;
    if (incoming && incoming.length > 0) setCachedBranches(incoming);
  }, [data]);

  const branches = cachedBranches.length > 0
    ? cachedBranches
    : (branchesData?.data.branches ?? []);

  // لو المالك اختار فرع معين، اعرض عمود الفرع ده بس
  const selectedBranchId = useAppStore(s => s.selectedBranchId);
  const visibleBranches = selectedBranchId
    ? branches.filter(b => b.id === selectedBranchId)
    : branches;

  const filtered = useMemo(() =>
    categoryTab ? products.filter(p => p.category?.slug === categoryTab) : products,
  [products, categoryTab]);

  return (
    <div className="p-6 w-full" dir="rtl">

      {/* ── Header Card ──────────────────────────────────────────────────────── */}
      <div className="rounded-2xl bg-white px-6 pt-6 pb-0 mb-6" style={{ boxShadow: SHADOW }}>

        {/* Title + actions */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 mb-1.5">الأصناف والأرصدة</h1>
            <p className="text-sm text-slate-500 leading-relaxed max-w-2xl">
              رصيد كل صنف في كل فرع. الحركة تُسجَّل تلقائياً من البيع والمرتجع والتحويل والاستلام.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {canAssignUnknownCost && (
              <button
                type="button"
                onClick={() => navigate("/inventory/unknown-cost")}
                className="shrink-0 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 hover:bg-amber-100 transition cursor-pointer"
              >
                <Coins className="h-4 w-4" />
                أصناف بدون تكلفة
                {!unknownCostQuery.isLoading && (unknownCostQuery.data?.data.products.length ?? 0) > 0 && (
                  <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs">{unknownCostQuery.data?.data.products.length}</span>
                )}
              </button>
            )}
            {canImport && (
              <button
                onClick={() => navigate("/inventory/import")}
                className="shrink-0 flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-500 shadow-sm hover:shadow-md transition cursor-pointer">
                <Upload className="h-4 w-4" />
                استيراد
              </button>
            )}
            <button
              onClick={() => navigate("/inventory/new")}
              className="shrink-0 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 shadow-sm hover:shadow-md transition cursor-pointer">
              <Plus className="h-4 w-4" />
              صنف جديد
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4 pb-6">
          {/* قيمة المخزون */}
          <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-50/30 p-5 border border-indigo-100/50">
            <p className="text-xs font-semibold text-indigo-600/70 mb-2 uppercase tracking-wide">قيمة المخزون بالتكلفة</p>
            <p className="text-3xl font-extrabold text-indigo-900 leading-none mb-1.5">
              {isLoading ? "—" : sarBig(summary?.inventory_cost_value ?? 0)}
            </p>
            <p className="text-xs text-indigo-600/60 font-medium">ر.س · كل الفروع</p>
          </div>
          
          {/* أصناف نشطة */}
          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-50/30 p-5 border border-slate-200/50">
            <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">أصناف نشطة</p>
            <p className="text-3xl font-extrabold text-slate-800 leading-none">
              {isLoading ? "—" : (summary?.active_products ?? 0).toLocaleString("en-US")}
            </p>
          </div>
          
          {/* تحت حد الطلب */}
          <div className="rounded-xl bg-gradient-to-br from-red-50 to-red-50/30 p-5 border border-red-100/50">
            <p className="text-xs font-semibold text-red-600/70 mb-2 uppercase tracking-wide">تحت حد الطلب</p>
            <p className="text-3xl font-extrabold text-red-600 leading-none">
              {isLoading ? "—" : (summary?.low_stock_products ?? 0).toLocaleString("en-US")}
            </p>
          </div>
          
          {/* بدون حركة */}
          <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-50/30 p-5 border border-amber-100/50">
            <p className="text-xs font-semibold text-amber-600/70 mb-2 uppercase tracking-wide">بدون حركة 90 يوماً</p>
            <p className="text-3xl font-extrabold text-amber-700 leading-none mb-1.5">—</p>
            <p className="text-xs text-amber-600/60 font-medium">قيمتها — ر.س</p>
          </div>
        </div>

        {/* Search */}
        <div className="pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 focus-within:border-indigo-400 focus-within:bg-indigo-50/30 transition-all">
            <Search className="h-5 w-5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="الاسم أو الماركة أو SKU أو الباركود"
              className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none text-right"
            />
            {searchInput && (
              <button 
                onClick={() => setSearchInput("")} 
                className="cursor-pointer text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg p-1 transition"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="relative flex overflow-x-auto [&::-webkit-scrollbar]:hidden">
          <div className="absolute bottom-0 left-0 right-0 h-px bg-slate-200" />
          {CATEGORY_TABS.map(t => (
            <button
              key={t.slug}
              onClick={() => setCategoryTab(t.slug)}
              className={cn(
                "relative shrink-0 px-6 pb-3.5 pt-4 text-sm font-semibold transition cursor-pointer whitespace-nowrap",
                categoryTab === t.slug
                  ? "text-indigo-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-indigo-600 after:rounded-full"
                  : "text-slate-400 hover:text-slate-700"
              )}
            >
              {t.label}
            </button>
          ))}
          <button
            onClick={() => setLowOnly(v => !v)}
            className={cn(
              "relative shrink-0 px-6 pb-3.5 pt-4 text-sm font-semibold transition cursor-pointer whitespace-nowrap",
              lowOnly
                ? "text-red-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-red-600 after:rounded-full"
                : "text-slate-400 hover:text-slate-700"
            )}
          >
            تحت حد الطلب
          </button>
        </div>
      </div>

      {/* ── Table Card ───────────────────────────────────────────────────────── */}
      <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-400">
            <PackageSearch className="h-10 w-10 opacity-20" />
            <p className="text-sm">{search || lowOnly ? "لا توجد نتائج مطابقة" : "لا توجد أصناف بعد."}</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm border-collapse" dir="rtl">
                <thead>
                  <tr className="bg-slate-50 border-y-2 border-slate-200">
                    <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wide border-l border-slate-200">الصنف</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wide border-l border-slate-200">المواصفات</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wide border-l border-slate-200">متوسط التكلفة</th>
                    <th className="px-5 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wide border-l border-slate-200">سعر البيع</th>
                    {visibleBranches.map(b => (
                      <th key={b.id} className="px-4 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wide text-center whitespace-nowrap border-l border-slate-200">
                        {b.name}
                      </th>
                    ))}
                    <th className="px-4 py-3.5 text-xs font-bold text-slate-600 uppercase tracking-wide text-center border-l border-slate-200">الإجمالي</th>
                    <th className="px-4 py-3.5" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => {
                    const isLow  = p.track_stock && p.min_stock > 0 && p.total_qty < p.min_stock;
                    const isZero = p.track_stock && p.total_qty === 0;

                    return (
                      <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition">

                        {/* الصنف */}
                        <td className="px-5 py-4 border-l border-slate-100">
                          <p className="font-bold text-slate-800 text-sm">{p.name}</p>
                          <p className="text-xs text-slate-400 mt-0.5" dir="ltr">
                            {p.sku} · {p.brand?.name ?? "—"}
                          </p>
                          {p.barcode && (
                            <p className="text-[10px] text-slate-300 mt-0.5 font-mono" dir="ltr">
                              {p.barcode}
                            </p>
                          )}
                        </td>

                        {/* المواصفات */}
                        <td className="px-5 py-4 max-w-[180px] border-l border-slate-100">
                          {attrSummary(p) && (
                            <p className="text-xs text-slate-500 leading-relaxed mb-1">
                              {attrSummary(p)}
                            </p>
                          )}
                          <p className="text-xs text-slate-400 font-medium">
                            {p.category?.name_ar || p.category?.name}
                            {p.attributes?.gender ? ` · ${p.attributes.gender === "men" ? "رجالي" : p.attributes.gender === "women" ? "نسائي" : "يونيسكس"}` : ""}
                          </p>
                        </td>

                        {/* متوسط التكلفة */}
                        <td className="px-5 py-4 whitespace-nowrap border-l border-slate-100" dir="ltr">
                          <span className="text-sm font-semibold text-slate-600">{sar(p.cost)}</span>
                        </td>

                        {/* سعر البيع */}
                        <td className="px-5 py-4 whitespace-nowrap border-l border-slate-100" dir="ltr">
                          <span className="text-sm font-bold text-slate-800">{sar(p.price)}</span>
                        </td>

                        {/* qty per branch */}
                        {visibleBranches.map(b => {
                          const bs  = p.stock_by_branch?.find(s => s.branch_id === b.id);
                          const qty = bs?.qty ?? null;
                          const low  = qty !== null && qty > 0 && qty < p.min_stock;
                          const zero = qty === 0;
                          return (
                            <td key={b.id} className="px-4 py-4 text-center border-l border-slate-100">
                              {qty === null
                                ? <span className="text-xs text-slate-300">—</span>
                                : (
                                  <div className="flex flex-col items-center gap-0.5">
                                    <span className={cn(
                                      "inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full text-xs font-bold px-1.5",
                                      zero ? "bg-red-100 text-red-600"
                                        : low ? "bg-amber-100 text-amber-700"
                                        : "bg-emerald-50 text-emerald-700"
                                    )}>
                                      {qty}
                                    </span>
                                    {bs?.avg_cost ? (
                                      <span className="text-[10px] text-slate-300" dir="ltr">
                                        {sar(bs.avg_cost)}
                                      </span>
                                    ) : null}
                                  </div>
                                )
                              }
                            </td>
                          );
                        })}

                        {/* الإجمالي */}
                        <td className="px-4 py-4 text-center border-l border-slate-100">
                          <span className={cn(
                            "text-sm font-extrabold",
                            isZero ? "text-red-600"
                              : isLow ? "text-amber-600"
                              : "text-slate-800"
                          )}>
                            {p.track_stock ? p.total_qty : "—"}
                          </span>
                        </td>

                        {/* edit */}
                        <td className="px-4 py-4">
                          <button
                            onClick={() => navigate(`/inventory/${p.id}/edit`)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition cursor-pointer">
                            <Pencil className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  {isFetching && <Loader2 className="h-3 w-3 animate-spin" />}
                  {meta?.total ?? 0} صنف إجمالاً
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPage(p => Math.max(p - 1, 1))}
                    disabled={(meta?.current_page ?? 1) <= 1}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <span className="px-2 text-xs font-semibold text-slate-600">
                    {meta?.current_page ?? 1} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                    disabled={(meta?.current_page ?? 1) >= totalPages}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
