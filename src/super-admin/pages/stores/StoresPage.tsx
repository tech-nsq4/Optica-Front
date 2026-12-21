import { useEffect, useState } from "react";
import { StoresHeader }               from "./components/StoresHeader";
import { StoresStats }                from "./components/StoresStats";
import { StoresFilters, type Filter } from "./components/StoresFilters";
import { StoresTable }                from "./components/StoresTable";
import { useSubscribers, useSubscribersUsage } from "@/super-admin/hooks/useSubscribers";

const PER_PAGE = 25;

function useDebounced<T>(value: T, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export function StoresPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [plan,   setPlan]   = useState("");
  const [page,   setPage]   = useState(1);

  const debouncedSearch = useDebounced(search);

  // أي تغيير في الفلاتر يرجع للصفحة الأولى
  useEffect(() => { setPage(1); }, [filter, debouncedSearch, plan]);

  const params = {
    q:        debouncedSearch,
    status:   filter === "all" ? "" : filter,
    plan,
    per_page: PER_PAGE,
    page,
  };

  const { data, isLoading, isError, isFetching, refetch } = useSubscribers(params);

  const subscribers  = data?.data.subscribers ?? [];
  const meta         = data?.meta;
  const statusCounts = meta?.status_counts;
  const usersMap     = useSubscribersUsage(subscribers.map(s => s.id));

  return (
    <div className="mx-auto  space-y-5 p-5" dir="rtl">
      <StoresHeader total={meta?.total} />

      <StoresStats
        counts={statusCounts}
        subscribers={subscribers}
        active={filter}
        onSelect={setFilter}
      />

      <StoresFilters
        filter={filter}
        search={search}
        plan={plan}
        statusCounts={statusCounts}
        onFilterChange={setFilter}
        onSearchChange={setSearch}
        onPlanChange={setPlan}
      />

      {isLoading ? (
        <TableSkeleton />
      ) : isError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50/60 py-14 text-center">
          <p className="text-sm font-semibold text-red-600">تعذّر تحميل المحلات</p>
          <p className="mt-1 text-xs text-red-400">تأكد من الاتصال ثم حاول مرة ثانية.</p>
          <button
            onClick={() => refetch()}
            className="mt-4 cursor-pointer rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-600 active:scale-95"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : (
        <StoresTable
          subscribers={subscribers}
          usersMap={usersMap}
          total={meta?.total ?? 0}
          page={meta?.current_page ?? page}
          lastPage={meta?.last_page ?? 1}
          perPage={meta?.per_page ?? PER_PAGE}
          fetching={isFetching}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white" style={{ boxShadow: "rgba(53,55,81,0.06) 0 6px 24px 0" }}>
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-slate-50 px-5 py-4">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-40 animate-pulse rounded bg-slate-100" />
            <div className="h-2.5 w-24 animate-pulse rounded bg-slate-50" />
          </div>
          <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
        </div>
      ))}
    </div>
  );
}