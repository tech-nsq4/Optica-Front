import { useState, useEffect } from "react";
import { Search, X, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "./followUpsData";
import { FollowUpsTable } from "./components/FollowUpsTable";
import { FollowUpStatsCard } from "./components/FollowUpStatsCard";
import { useFollowUps } from "@/admin/hooks/useFollowUps";
import type { ListParams } from "@/admin/services/followups.service";

const PAGE_SIZE = 25;

type Status = NonNullable<ListParams["status"]>;

const STATUS_TABS: { key: Status; label: string }[] = [
  { key: "open", label: "بانتظار البيع" },
  { key: "closed", label: "مُغلقة" },
];

function useDebounced<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export function FollowUpsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status>("open");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounced(search.trim());

  const params: ListParams = {
    q: debouncedSearch || undefined,
    status,
    page,
    per_page: PAGE_SIZE,
  };

  const { data, isLoading, isError, isFetching, refetch } = useFollowUps(params);
  const followUps = data?.data.follow_ups ?? [];
  const kpis = data?.data.kpis;
  const meta = data?.meta;

  const pageCount = meta ? Math.max(1, meta.last_page) : 1;

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function changeStatus(next: Status) {
    if (next === status) return;
    setStatus(next);
    setPage(1);
  }

  return (
    <div className="p-6 w-full" dir="rtl">
      {/* ── Header + Stats ── */}
      <div className="rounded-2xl bg-white px-6 pt-6 pb-6 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center justify-between mb-6">
          <div className="text-right">
            <h1 className="text-2xl font-bold text-slate-800">جهاز اختبار النظارة</h1>
            <p className="text-sm text-slate-500 mt-1">
              متابعة العملاء الذين أجروا فحص النظر ولم يشتروا نظارة. ابدأ البيع بضغطة واحدة والمقاس جاهز.
            </p>
          </div>
        </div>
        <FollowUpStatsCard kpis={kpis} />
      </div>

      {/* ── Filters ── */}
      <div
        className="rounded-2xl bg-white px-6 py-4 mb-5 flex flex-wrap items-center gap-4"
        style={{ boxShadow: SHADOW }}
      >
        {/* Search */}
        <div className="flex flex-1 min-w-[300px] items-center gap-3 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => changeSearch(e.target.value)}
            placeholder="اسم العميل أو الجوال"
            className="flex-1 bg-transparent text-sm font-medium text-slate-700 placeholder:text-slate-400 outline-none text-right"
          />
          {isFetching && !isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-slate-300 shrink-0" aria-label="جاري التحديث" />
          ) : null}
          {search && (
            <button
              type="button"
              onClick={() => changeSearch("")}
              className="text-slate-400 hover:text-slate-600 transition cursor-pointer"
              aria-label="مسح البحث"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Status tabs */}
        <div
          role="tablist"
          className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white p-1.5"
        >
          {STATUS_TABS.map((t) => (
            <button
              type="button"
              role="tab"
              aria-selected={status === t.key}
              key={t.key}
              onClick={() => changeStatus(t.key)}
              className={cn(
                "rounded-lg px-5 py-2.5 text-sm font-bold transition-all cursor-pointer whitespace-nowrap",
                status === t.key
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Table ── */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      ) : isError && !data ? (
        <div
          className="rounded-2xl bg-white py-14 px-6 text-center"
          style={{ boxShadow: SHADOW }}
          role="alert"
        >
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50">
            <AlertCircle className="h-6 w-6 text-rose-500" />
          </div>
          <p className="text-sm font-bold text-slate-800">تعذّر تحميل المتابعات</p>
          <p className="mt-1 text-xs text-slate-400">تحقق من الاتصال وحاول مرة أخرى.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 transition cursor-pointer active:scale-95"
          >
            <RefreshCw className="h-4 w-4" />
            إعادة المحاولة
          </button>
        </div>
      ) : (
        <div className={cn("transition-opacity", isFetching && "opacity-60")}>
          <FollowUpsTable
            followUps={followUps}
            total={meta?.total ?? 0}
            page={page}
            pageCount={pageCount}
            onPage={setPage}
          />
        </div>
      )}
    </div>
  );
}