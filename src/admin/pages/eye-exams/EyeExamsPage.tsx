import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, X, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "./eyeExamsData";
import { ExamsTable }     from "./components/ExamsTable";
import { ExamStatsCard }  from "./components/ExamStatsCard";
import { usePrescriptions } from "@/admin/hooks/usePrescriptions";
import type { ListParams } from "@/admin/services/prescriptions.service";

const PAGE_SIZE = 25;

export function EyeExamsPage() {
  const navigate = useNavigate();

  const [search,   setSearch]   = useState("");
  const [period,   setPeriod]   = useState<ListParams["period"]>("all");
  const [page,     setPage]     = useState(1);

  const params: ListParams = {
    q: search || undefined,
    period: period === "all" ? undefined : period,
    page,
    per_page: PAGE_SIZE,
  };

  const { data, isLoading } = usePrescriptions(params);
  const prescriptions = data?.data.prescriptions ?? [];
  const kpis = data?.data.kpis;
  const meta = data?.meta;

  const pageCount = meta ? meta.last_page : 1;

  return (
    <div className="p-6 w-full" dir="rtl">

      {/* ── Header + Stats ── */}
      <div className="rounded-2xl bg-white px-6 pt-6 pb-6 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center justify-between mb-6">
          <div className="text-right">
            <h1 className="text-2xl font-bold text-slate-800">فحوصات النظر</h1>
            <p className="text-sm text-slate-500 mt-1">كل الفحوصات المسجلة. اضغط على أي فحص لعرض الوصفة كاملة.</p>
          </div>
          <button
            onClick={() => navigate("/admin/eye-exams/new")}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95">
            <Plus className="h-4 w-4" />فحص جديد
          </button>
        </div>
        <ExamStatsCard kpis={kpis} />
      </div>

      {/* ── Filters ── */}
      <div className="rounded-2xl bg-white px-6 py-4 mb-5 flex flex-wrap items-center gap-4"
        style={{ boxShadow: SHADOW }}>

        {/* Search */}
        <div className="flex flex-1 min-w-[300px] items-center gap-3 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="اسم العميل أو الجوال"
            className="flex-1 bg-transparent text-sm font-medium text-slate-700 placeholder:text-slate-400 outline-none text-right" />
          {search && (
            <button onClick={() => setSearch("")} className="text-slate-400 hover:text-slate-600 transition cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Period tabs */}
        <div className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-white p-1.5" dir="rtl">
          {(["all","today","week","month"] as const).map(p => (
            <button key={p} onClick={() => { setPeriod(p); setPage(1); }}
              className={cn("rounded-lg px-5 py-2.5 text-sm font-bold transition-all cursor-pointer whitespace-nowrap",
                period === p ? "bg-indigo-600 text-white shadow-md" : "text-slate-500 hover:text-slate-700 hover:bg-slate-50")}>
              {{ all:"الكل", today:"اليوم", week:"هذا الأسبوع", month:"هذا الشهر" }[p]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Table ── */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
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
