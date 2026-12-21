import { SHADOW } from ".";
import {
  OrdersHeader,
  OrdersFilters,
  OrdersStats,
  ViewToggle,
  BoardView,
  TableLoadingSkeleton,
  OrdersTableView,
} from "./components";
import {
  useOrdersFilters,
  useOrdersBoard,
  useFilteredOrders,
} from "./hooks";

export function OrdersPage() {
  const {
    view,
    setView,
    boardQuery,
    boardState,
    moveOrder,
    lateCount,
    todayCount,
  } = useOrdersBoard();

  const {
    search,
    setSearch,
    labFilter,
    setLabFilter,
    lateOnly,
    setLateOnly,
    allLabs,
  } = useOrdersFilters();

  const { filteredBoard, tableOrders, totalCount } = useFilteredOrders(
    boardState,
    search,
    labFilter,
    lateOnly,
  );

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* ── Header Card ── */}
      <OrdersHeader lateCount={lateCount} todayCount={todayCount} />

      {/* Controls row */}
      <div
        className="rounded-2xl bg-white px-6 py-5 mb-5"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex flex-wrap items-center gap-3">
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
      </div>

      {/* ── Error banner ── */}
      {boardQuery.isError && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          تعذّر تحميل الطلبات. البيانات المعروضة قد تكون غير محدّثة.
        </div>
      )}

      {/* ── Board View ── */}
      {view === "board" && (
        <BoardView
          board={filteredBoard}
          isLoading={boardQuery.isLoading}
          onMoveOrder={moveOrder}
        />
      )}

      {/* ── Table View ── */}
      {view === "table" &&
        (boardQuery.isLoading ? (
          <TableLoadingSkeleton />
        ) : (
          <OrdersTableView orders={tableOrders} />
        ))}

      {/* Summary footer */}
      <p className="text-center text-[11px] text-slate-300 mt-6">
        {totalCount} طلب
      </p>
    </div>
  );
}