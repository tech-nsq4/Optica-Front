import { AlertCircle, ClipboardList } from "lucide-react";
import {
  OrdersFilters,
  OrdersStats,
  ViewToggle,
  BoardView,
  TableLoadingSkeleton,
  OrdersTableView,
} from "./components";
import { useOrdersFilters, useOrdersBoard, useFilteredOrders } from "./hooks";

// تنسيق المكونات الفرعية من الصفحة: كروت بدون حدود، ظل خفيف، ومؤشر يد
const PAGE_STYLE = `
  .orders-page :is(div, section, article)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]):not(:has(> input, > select)) {
    border: 0 !important;
    box-shadow: 0 8px 28px rgb(49 46 129 / 0.10) !important;
  }
  .orders-page button:not(:disabled), .orders-page select, .orders-page tbody tr { cursor: pointer; }
  .orders-page tbody tr:hover { background-color: rgb(238 242 255 / 0.7); }
`;

export function OrdersPage() {
  const { view, setView, boardQuery, boardState, moveOrder, lateCount, todayCount } = useOrdersBoard();

  const { search, setSearch, labFilter, setLabFilter, lateOnly, setLateOnly, allLabs } = useOrdersFilters();

  const { filteredBoard, tableOrders, totalCount } = useFilteredOrders(boardState, search, labFilter, lateOnly);

  return (
    <div className="orders-page min-h-full w-full space-y-5 bg-white p-4 sm:p-6" dir="rtl">
      <style>{PAGE_STYLE}</style>

      <header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-bl from-indigo-600 via-indigo-900 to-slate-950 px-6 py-9 text-white sm:px-9">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-cyan-400/25 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
            <ClipboardList className="h-8 w-8" aria-hidden />
          </span>
          <div>
            <h1 className="text-3xl font-extrabold">طلبات النظارات</h1>
            <p className="mt-2 text-sm text-indigo-200">متابعة الطلبات من المعمل حتى التسليم</p>
          </div>
        </div>
        <div className="relative flex flex-wrap items-center gap-3">
          {lateCount > 0 && (
            <span className="rounded-full bg-rose-500 px-4 py-2 text-sm font-bold">{lateCount} متأخر</span>
          )}
          <div className="rounded-2xl bg-white/10 px-6 py-3 text-center ring-1 ring-white/15">
            <p className="text-3xl font-extrabold tabular-nums">{totalCount}</p>
            <p className="text-xs text-indigo-200">طلب معروض</p>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-white p-4 shadow-[0_10px_40px_rgba(49,46,129,0.10)]">
        <OrdersFilters
          search={search}
          onSearchChange={setSearch}
          labFilter={labFilter}
          onLabFilterChange={setLabFilter}
          lateOnly={lateOnly}
          onLateOnlyChange={setLateOnly}
          allLabs={allLabs}
        />
        <OrdersStats todayCount={todayCount} lateCount={lateCount} />
        <ViewToggle
          view={view}
          onViewChange={setView}
          isFetching={boardQuery.isFetching}
          isLoading={boardQuery.isLoading}
        />
      </div>

      {boardQuery.isError && (
        <div role="alert" className="flex items-center gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
          تعذّر تحميل الطلبات. البيانات المعروضة قد تكون غير محدّثة.
        </div>
      )}

      {view === "board" && (
        <BoardView board={filteredBoard} isLoading={boardQuery.isLoading} onMoveOrder={moveOrder} />
      )}

      {view === "table" &&
        (boardQuery.isLoading ? <TableLoadingSkeleton /> : <OrdersTableView orders={tableOrders} />)}
    </div>
  );
}