import { useState } from "react";
import { StoresHeader }                    from "./components/StoresHeader";
import { StoresFilters, type Filter }      from "./components/StoresFilters";
import { StoresTable }                     from "./components/StoresTable";
import { useSubscribers }                  from "@/super-admin/hooks/useSubscribers";
import { subscribersService }              from "@/super-admin/services/subscribers.service";
import { Download }                        from "lucide-react";

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-32">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
    </div>
  );
}

export function StoresPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [plan,   setPlan]   = useState("");

  const { data, isLoading, isError } = useSubscribers({
    q:      search,
    status: filter === "all" ? "" : filter,
    plan,
    per_page: 25,
  });

  const subscribers  = data?.data.subscribers ?? [];
  const statusCounts = data?.meta.status_counts;

  return (
    <div className="p-5 max-w-7xl mx-auto space-y-4" dir="rtl">
      <StoresHeader total={data?.meta.total} />

      <div className="flex justify-end">
        <button
          onClick={() => window.open(subscribersService.exportCsv(), "_blank")}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer active:scale-95"
        >
          <Download className="h-4 w-4" />
          تصدير CSV
        </button>
      </div>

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
        <PageLoader />
      ) : isError ? (
        <div className="text-center py-16 text-sm text-red-500">تعذّر تحميل البيانات</div>
      ) : (
        <StoresTable subscribers={subscribers} total={data?.meta.total ?? 0} />
      )}
    </div>
  );
}
