import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, X, Loader2, Eye, AlertCircle } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { ExamsTable } from "./components/ExamsTable";
import { ExamStatsCard } from "./components/ExamStatsCard";
import { usePrescriptions } from "@/admin/hooks/usePrescriptions";
import type { ListParams } from "@/admin/services/prescriptions.service";

const PAGE_SIZE = 25;

const PERIODS = [
  { key: "all", label: "الكل" },
  { key: "today", label: "اليوم" },
  { key: "week", label: "هذا الأسبوع" },
  { key: "month", label: "هذا الشهر" },
] as const;

const CARD = "rounded-3xl bg-white shadow-[0_10px_40px_rgba(49,46,129,0.10)]";

// كروت المكونات الفرعية: بدون حدود، ظل خفيف، ومؤشر يد
const PAGE_STYLE = `
  .exams-page :is(div, section, article)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]):not(:has(> input, > select)) {
    border: 0 !important;
    box-shadow: 0 10px 40px rgb(49 46 129 / 0.10) !important;
  }
  .exams-page button:not(:disabled) { cursor: pointer; }
  .exams-page tbody tr:hover { background-color: rgb(238 242 255 / 0.7); }
`;

export function EyeExamsPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState<ListParams["period"]>("all");
  const [page, setPage] = useState(1);

  const params: ListParams = {
    q: search || undefined,
    period: period === "all" ? undefined : period,
    page,
    per_page: PAGE_SIZE,
  };

  const { data, isLoading, isError } = usePrescriptions(params);
  const prescriptions = data?.data.prescriptions ?? [];
  const kpis = data?.data.kpis;
  const meta = data?.meta;

  const pageCount = meta ? meta.last_page : 1;

  return (
    <div className="exams-page min-h-full w-full space-y-5 bg-white p-4 sm:p-6" dir="rtl">
      <style>{PAGE_STYLE}</style>

      <header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-bl from-indigo-600 via-indigo-900 to-slate-950 px-6 py-9 text-white sm:px-9">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-cyan-400/25 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <Eye className="h-8 w-8" aria-hidden />
          </span>
          <div>
            <h1 className="text-3xl font-extrabold">فحوصات النظر</h1>
            <p className="mt-2 text-sm text-indigo-200">كل الفحوصات المسجلة. اضغط على أي فحص لعرض الوصفة كاملة.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate("/eye-exams/new")}
          className="relative flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
        >
          <Plus className="h-4 w-4" />فحص جديد
        </button>
      </header>

      <div className={cn(CARD, "p-5")}>
        <ExamStatsCard kpis={kpis} />
      </div>

      <div className={cn(CARD, "flex flex-wrap items-center gap-3 p-4")}>
        <div className="flex min-w-[240px] flex-1 items-center gap-3 rounded-full bg-slate-100 px-5 py-3 transition focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-400">
          <Search className="h-5 w-5 shrink-0 text-indigo-500" aria-hidden />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="اسم العميل أو الجوال"
            aria-label="البحث باسم العميل أو الجوال"
            className="flex-1 bg-transparent text-right text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
          />
          {search && (
            <button type="button" onClick={() => { setSearch(""); setPage(1); }} className="text-slate-400 hover:text-slate-700" aria-label="مسح البحث">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-3xl bg-slate-100 p-1.5">
          {PERIODS.map((p) => (
            <button
              type="button"
              key={p.key}
              aria-pressed={period === p.key}
              onClick={() => { setPeriod(p.key); setPage(1); }}
              className={cn(
                "whitespace-nowrap rounded-full px-5 py-2 text-sm font-bold transition-all",
                period === p.key
                  ? "bg-gradient-to-l from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200"
                  : "text-slate-600 hover:bg-white",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {isError && (
        <div role="alert" className="flex items-center gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
          تعذّر تحميل الفحوصات. تحقق من الاتصال وأعد المحاولة.
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20" role="status" aria-label="جاري التحميل">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : (
        <ExamsTable
          exams={prescriptions}
          total={meta?.total ?? 0}
          page={page}
          pageCount={pageCount}
          onPage={setPage}
        />
      )}
    </div>
  );
}