import { useState } from "react";
import { LayoutGrid, SplitSquareHorizontal } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useTickets } from "@/super-admin/hooks/useSupport";
import type { SupportTicket } from "@/super-admin/services/support.service";
import { SupportHeader } from "./components/SupportHeader";
import { TicketsList, type StatusTab } from "./components/TicketsList";
import { TicketChat } from "./components/TicketChat";
import { TicketsTable } from "./components/TicketsTable";

const PER_PAGE = 25;

export function SupportPage() {
  const [tab, setTab] = useState<StatusTab>("open");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<SupportTicket | null>(null);
  const [view, setView] = useState<"split" | "table">("split");

  const debouncedSearch = useDebounce(search, 400);

  // Reset to page 1 when filters change
  const filtersKey = `${tab}|${debouncedSearch}`;
  const [lastFiltersKey, setLastFiltersKey] = useState(filtersKey);
  const effectivePage = lastFiltersKey === filtersKey ? page : 1;
  if (lastFiltersKey !== filtersKey) setLastFiltersKey(filtersKey);

  const { data, isLoading } = useTickets({
    status: tab,
    q: debouncedSearch || undefined,
    per_page: PER_PAGE,
    page: effectivePage,
  });

  const tickets = data?.data.tickets ?? [];
  const counts = data?.data.counts;
  const meta = data?.meta;

  // Keep the chat open on the selected ticket even after refetch
  const selectedId = selected?.id ?? null;

  const handleTabChange = (t: StatusTab) => {
    setTab(t);
    setSelected(null);
  };

  const handleSearch = (q: string) => {
    setSearch(q);
  };

  return (
    <div className="mx-auto space-y-4 p-5" dir="rtl">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <SupportHeader counts={counts} loading={isLoading && !data} />
        </div>
        {/* View toggle */}
        <div className="flex shrink-0 items-center gap-1 rounded-xl bg-white p-1" style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
          <button
            onClick={() => setView("split")}
            title="عرض المحادثة"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
              view === "split" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-600"
            )}
          >
            <SplitSquareHorizontal className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView("table")}
            title="عرض الجدول"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition cursor-pointer",
              view === "table" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-600"
            )}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Split view — قائمة + محادثة */}
      {view === "split" && (
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-1">
            <TicketsList
              tickets={tickets}
              counts={counts}
              loading={isLoading && !data}
              activeId={selectedId}
              onSelect={setSelected}
              tab={tab}
              onTabChange={handleTabChange}
              search={search}
              onSearchChange={handleSearch}
            />
          </div>
          <div className="col-span-2">
            <TicketChat ticketId={selectedId} />
          </div>
        </div>
      )}

      {/* Table view */}
      {view === "table" && (
        <TicketsTable
          tickets={tickets}
          loading={isLoading && !data}
          meta={meta}
          page={effectivePage}
          onPageChange={setPage}
          onSelect={(t) => {
            setSelected(t);
            setView("split");
          }}
        />
      )}
    </div>
  );
}
