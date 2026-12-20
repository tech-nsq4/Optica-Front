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

type View = "split" | "table";

const VIEWS: { key: View; title: string; icon: React.ElementType }[] = [
  { key: "split", title: "عرض المحادثة", icon: SplitSquareHorizontal },
  { key: "table", title: "عرض الجدول", icon: LayoutGrid },
];

export function SupportPage() {
  const [tab, setTab] = useState<StatusTab>("open");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<SupportTicket | null>(null);
  const [view, setView] = useState<View>("split");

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
  const selectedId = selected?.id ?? null;

  const handleTabChange = (t: StatusTab) => {
    setTab(t);
    setSelected(null);
  };

  return (
    <div className="mx-auto space-y-5 p-5" dir="rtl">
      <SupportHeader counts={counts} loading={isLoading && !data}>
        <div className="flex items-center gap-1 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-100">
          {VIEWS.map(({ key, title, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setView(key)}
              title={title}
              className={cn(
                "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition",
                view === key
                  ? "bg-white text-indigo-600 shadow-sm ring-1 ring-slate-100"
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </SupportHeader>

      {view === "split" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <TicketsList
              tickets={tickets}
              counts={counts}
              loading={isLoading && !data}
              activeId={selectedId}
              onSelect={setSelected}
              tab={tab}
              onTabChange={handleTabChange}
              search={search}
              onSearchChange={setSearch}
            />
          </div>
          <div className="lg:col-span-2">
            <TicketChat ticketId={selectedId} />
          </div>
        </div>
      )}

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