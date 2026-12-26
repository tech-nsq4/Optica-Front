import { useState, useEffect } from "react";
import { Search, X, Loader2, AlertCircle, RefreshCw, Glasses } from "lucide-react";
import { cn } from "@/shared/lib/utils";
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

const CARD = "rounded-3xl bg-white shadow-[0_10px_40px_rgba(49,46,129,0.10)]";

// كروت المكونات الفرعية: بدون حدود، ظل خفيف، ومؤشر يد
const PAGE_STYLE = `
  .followups-page :is(div, section, article)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]):not(:has(> input, > select)) {
    border: 0 !important;
    box-shadow: 0 10px 40px rgb(49 46 129 / 0.10) !important;
  }
  .followups-page button:not(:disabled) { cursor: pointer; }
  .followups-page tbody tr:hover { background-color: rgb(238 242 255 / 0.7); }
`;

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
    <div className="followups-page min-h-full w-full space-y-5 bg-white p-4 sm:p-6" dir="rtl">
      <style>{PAGE_STYLE}</style>

      <header className="relative flex items-center gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-bl from-indigo-600 via-indigo-900 to-slate-950 px-6 py-9 text-white sm:px-9">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-cyan-400/25 blur-3xl" />
        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <Glasses className="h-8 w-8" aria-hidden />
        </span>
        <div className="relative">
          <h1 className="text-2xl font-extrabold sm:text-3xl">جهاز اختبار النظارة</h1>
          <p className="mt-2 text-sm text-indigo-200">
            متابعة العملاء الذين أجروا فحص النظر ولم يشتروا نظارة. ابدأ البيع بضغطة واحدة والمقاس جاهز.
          </p>
        </div>
      </header>

      <div className={cn(CARD, "p-5")}>
        <FollowUpStatsCard kpis={kpis} />
      </div>

      <div className={cn(CARD, "flex flex-wrap items-center gap-3 p-4")}>
        <div className="flex min-w-[240px] flex-1 items-center gap-3 rounded-full bg-slate-100 px-5 py-3 transition focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-400">
          <Search className="h-5 w-5 shrink-0 text-indigo-500" aria-hidden />
          <input
            type="text"
            value={search}
            onChange={(e) => changeSearch(e.target.value)}
            placeholder="اسم العميل أو الجوال"
            aria-label="البحث باسم العميل أو الجوال"
            className="flex-1 bg-transparent text-right text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
          />
          {isFetching && !isLoading && (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-400" aria-label="جاري التحديث" />
          )}
          {search && (
            <button type="button" onClick={() => changeSearch("")} className="text-slate-400 hover:text-slate-700" aria-label="مسح البحث">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div role="tablist" className="flex items-center gap-1 rounded-full bg-slate-100 p-1.5">
          {STATUS_TABS.map((t) => (
            <button
              type="button"
              role="tab"
              aria-selected={status === t.key}
              key={t.key}
              onClick={() => changeStatus(t.key)}
              className={cn(
                "whitespace-nowrap rounded-full px-6 py-2 text-sm font-bold transition-all",
                status === t.key
                  ? "bg-gradient-to-l from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200"
                  : "text-slate-600 hover:bg-white",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20" role="status" aria-label="جاري التحميل">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : isError && !data ? (
        <div className={cn(CARD, "px-6 py-14 text-center")} role="alert">
          <AlertCircle className="mx-auto mb-3 h-12 w-12 text-rose-500" />
          <p className="text-sm font-bold text-slate-800">تعذّر تحميل المتابعات</p>
          <p className="mt-1 text-xs text-slate-500">تحقق من الاتصال وحاول مرة أخرى.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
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