import { useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, BookOpen, Download, Loader2, Printer } from "lucide-react";
import { useAdminBranches } from "@/admin/hooks/useBranches";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useAppStore } from "@/shared/store/useAppStore";
import { ApiError } from "@/shared/services/api";
import {
  financialStatementsService,
  type BalanceSheetData,
  type IncomeStatementData,
  type StatementFilters,
  type StatementLine,
  type StatementName,
  type TrialBalanceData,
} from "@/admin/services/financialStatements.service";

type Tab = StatementName;
const TABS: { id: Tab; label: string }[] = [
  { id: "trial-balance", label: "ميزان المراجعة" },
  { id: "income-statement", label: "قائمة الدخل" },
  { id: "balance-sheet", label: "المركز المالي" },
];
const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
const money = (n: number) => {
  const v = Math.abs(n / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return n < 0 ? `(${v})` : v;
};

const formatStartedAt = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("ar-SA-u-ca-gregory", {
        dateStyle: "medium",
        timeZone: "Africa/Cairo",
      }).format(date);
};

const PAGE_STYLE = `
  .financial-statements :is(div, section, article)[class*="rounded-"][class*="border"]:not([class*="rounded-full"]):not(:has(> input, > select)) {
    border: 0 !important;
    box-shadow: 0 1px 3px rgb(15 23 42 / 0.05), 0 8px 24px rgb(15 23 42 / 0.08) !important;
  }
  .financial-statements button:not(:disabled), .financial-statements select { cursor: pointer; }
  .financial-statements tbody tr:hover { background-color: rgb(238 242 255 / 0.7); }
`;
const FILTER_LABEL = "grid gap-2 text-sm font-bold text-slate-700";
const FILTER_INPUT = "block h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 shadow-inner shadow-slate-900/[0.02] outline-none transition hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100";

export function FinancialStatementsPage() {
  const canView = useHasPermission("journal.view");
  const adminUser = useAppStore((s) => s.adminUser);
  const { data: branchesResponse } = useAdminBranches();
  const branches = branchesResponse?.data.branches ?? [];
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const initialTab: Tab = requestedTab === "income-statement" || requestedTab === "balance-sheet" ? requestedTab : "trial-balance";
  const [tab, setTab] = useState<Tab>(initialTab);
  const currentDay = today();
  const [from, setFrom] = useState(searchParams.get("from") || `${currentDay.slice(0, 4)}-01-01`);
  const [to, setTo] = useState(searchParams.get("to") || currentDay);
  const [asOf, setAsOf] = useState(searchParams.get("as_of") || currentDay);
  const branchSession = useAppStore((s) => s.branchSession);
  const isRestricted =
    !!branchSession && !branchSession.all_branches && !branchSession.is_system_admin;
  const [branch, setBranch] = useState(
    isRestricted ? String(branchSession?.working_branch?.id ?? "") : "",
  );
  const [includeZero, setIncludeZero] = useState(false);
  const filters: StatementFilters = useMemo(
    () =>
      tab === "balance-sheet"
        ? { as_of: asOf, ...(branch ? { branch_id: Number(branch) } : {}) }
        : {
            from,
            to,
            ...(branch ? { branch_id: Number(branch) } : {}),
            ...(tab === "trial-balance"
              ? { include_zero: includeZero ? 1 : 0 }
              : {}),
          },
    [tab, from, to, asOf, branch, includeZero],
  );
  const report = useQuery<TrialBalanceData | IncomeStatementData | BalanceSheetData>({
    queryKey: ["admin", "journal", "statement", tab, filters],
    queryFn: () =>
      tab === "trial-balance"
        ? financialStatementsService.getTrialBalance(filters)
        : tab === "income-statement"
          ? financialStatementsService.getIncomeStatement(filters)
          : financialStatementsService.getBalanceSheet(filters),
    enabled: canView,
  });
  const data = report.data as
    | TrialBalanceData
    | IncomeStatementData
    | BalanceSheetData
    | undefined;
  const [exportError, setExportError] = useState("");

  const exportCsv = async () => {
    setExportError("");
    try {
      const blob = await financialStatementsService.export(tab, filters);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download =
        tab === "balance-sheet"
          ? `opticflow-balance-sheet-${asOf}.csv`
          : `opticflow-${tab}-${from}-${to}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setExportError(
        error instanceof Error ? error.message : "تعذر تصدير القائمة",
      );
    }
  };

  if (!canView)
    return (
      <div className="p-8 text-center text-rose-700" dir="rtl">
        ليس لديك صلاحية عرض القوائم المالية.
      </div>
    );
  const apiErrors =
    report.error instanceof ApiError ? report.error.errors : undefined;
  const meta = data;

  return (
    <main
      className={`financial-statements min-h-full w-full space-y-5 bg-white p-4 sm:p-6 ${tab === "trial-balance" ? "trial-balance-print" : ""}`}
      dir="rtl"
    >
      <style>{PAGE_STYLE}</style>
      <header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-bl from-indigo-700 via-indigo-900 to-slate-950 px-6 py-7 text-white sm:px-8">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-72 w-72 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><BookOpen className="h-7 w-7" aria-hidden /></span>
          <div><h1 className="text-2xl font-extrabold">القوائم المالية</h1>
          <p className="mt-1 text-sm text-indigo-200">
            ميزان المراجعة وقائمة الدخل والمركز المالي
          </p></div>
        </div>
        <div className="print:hidden relative flex gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <Printer className="h-4 w-4" />
            طباعة
          </button>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-sm font-bold text-indigo-800 shadow-sm transition hover:bg-indigo-50"
          >
            <Download className="h-4 w-4" />
            تصدير CSV
          </button>
        </div>
      </header>

      <nav
        className="flex flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm print:hidden"
        aria-label="القوائم المالية"
      >
        {TABS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${tab === item.id ? "bg-indigo-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
            aria-current={tab === item.id ? "page" : undefined}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <section className="print:hidden space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className={`grid items-end gap-4 sm:grid-cols-2 ${tab === "trial-balance" ? "xl:grid-cols-4" : tab === "balance-sheet" ? "xl:grid-cols-2" : "xl:grid-cols-3"}`}>
        {tab === "balance-sheet" ? (
          <label className={FILTER_LABEL}>
            في تاريخ
            <input
              className={FILTER_INPUT}
              type="date"
              value={asOf}
              onChange={(e) => setAsOf(e.target.value)}
            />
          </label>
        ) : (
          <>
            <label className={FILTER_LABEL}>
              من
              <input
                className={FILTER_INPUT}
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label className={FILTER_LABEL}>
              إلى
              <input
                className={FILTER_INPUT}
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
          </>
        )}
        <label className={FILTER_LABEL}>
          الفرع
          <select
            className={FILTER_INPUT}
            value={branch}
            disabled={isRestricted}
            onChange={(e) => setBranch(e.target.value)}
          >
            {!isRestricted && <option value="">كل الفروع</option>}
            {branches.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        {tab === "trial-balance" && (
          <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 transition hover:border-slate-300">
            <input
              type="checkbox"
              checked={includeZero}
              onChange={(e) => setIncludeZero(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            إظهار الحسابات الصفرية
          </label>
        )}
        {tab !== "balance-sheet" && (
          <div className="col-span-full flex flex-wrap items-center justify-start gap-2 border-t border-slate-100 pt-4 sm:gap-3">
            <span className="mx-1 text-xs font-bold text-slate-500">فترات سريعة</span>
            {(["month", "last-month", "quarter", "year"] as const).map(
              (shortcut) => (
                <button
                  key={shortcut}
                  onClick={() => {
                    const now = new Date(`${currentDay}T12:00:00+03:00`);
                    if (shortcut === "year") {
                      setFrom(`${currentDay.slice(0, 4)}-01-01`);
                      setTo(currentDay);
                    } else if (shortcut === "month") {
                      setFrom(`${currentDay.slice(0, 7)}-01`);
                      setTo(currentDay);
                    } else if (shortcut === "last-month") {
                      const d = new Date(
                        now.getFullYear(),
                        now.getMonth() - 1,
                        1,
                      );
                      setFrom(
                        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`,
                      );
                      setTo(
                        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()).padStart(2, "0")}`,
                      );
                    } else {
                      const quarter = Math.floor(now.getMonth() / 3);
                      setFrom(
                        `${now.getFullYear()}-${String(quarter * 3 + 1).padStart(2, "0")}-01`,
                      );
                      setTo(currentDay);
                    }
                  }}
                  className="flex min-h-11 min-w-28 items-center justify-center whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center text-xs font-bold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  {
                    {
                      month: "الشهر ده",
                      "last-month": "الشهر اللي فات",
                      quarter: "الربع",
                      year: "السنة",
                    }[shortcut]
                  }
                </button>
              ),
            )}
          </div>
        )}
        </div>
      </section>

      {apiErrors && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
        >
          {Object.entries(apiErrors).map(([key, value]) => (
            <p key={key}>
              {key}: {Array.isArray(value) ? value.join("، ") : value}
            </p>
          ))}
        </div>
      )}
      {exportError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
        >
          {exportError}
        </div>
      )}
      {report.isLoading ? (
        <div className="flex justify-center p-16">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-700" />
        </div>
      ) : report.isError ? (
        <div role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-700">
          <AlertCircle className="ml-2 inline h-5 w-5" />
          تعذر تحميل القائمة المالية.
        </div>
      ) : data ? (
        <>
          <div className="hidden print:block text-center">
            <h2 className="text-xl font-bold">
              {adminUser?.subscriber?.name ?? "المحل"} —{" "}
              {TABS.find((item) => item.id === tab)?.label}
            </h2>
            <p>
              {tab === "balance-sheet" ? asOf : `${from} — ${to}`} |{" "}
              {branch
                ? branches.find((item) => String(item.id) === branch)?.name
                : "كل الفروع"}
            </p>
          </div>
          {meta && !meta.auto_journal_started && (
            <Notice>
              القيود التلقائية لم تبدأ بعد، فالقوائم دي فيها القيود اليدوية بس.
              ابدأ القيود التلقائية من صفحة القيود اليومية.
            </Notice>
          )}
          {meta?.auto_journal_started_at &&
            tab !== "balance-sheet" &&
            from < meta.auto_journal_started_at.slice(0, 10) && (
              <Notice>
                العمليات قبل <span dir="ltr">{formatStartedAt(meta.auto_journal_started_at)}</span> داخلة في القيد
                الافتتاحي بس، مش بالتفصيل.
              </Notice>
            )}
          {tab === "trial-balance" && <TrialBalance data={data as TrialBalanceData} />}
          {tab === "income-statement" && (
            <IncomeStatement data={data as IncomeStatementData} />
          )}
          {tab === "balance-sheet" && (
            <BalanceSheet data={data as BalanceSheetData} />
          )}
        </>
      ) : null}
      <style>{`@media print { @page { size: ${tab === "trial-balance" ? "A4 landscape" : "A4"}; margin: 12mm; } body * { visibility: hidden; } .financial-statements, .financial-statements * { visibility: visible; } .financial-statements { position:absolute; inset:0; width:100%; max-width:none; padding:0; } .financial-statements .print\\:hidden { display:none!important; } }`}</style>
    </main>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
      {children}
    </div>
  );
}
function Amount({ value }: { value: number }) {
  return <span dir="ltr">{money(value)}</span>;
}
function TrialBalance({ data }: { data: TrialBalanceData }) {
  const cols = [
    "opening_debit",
    "opening_credit",
    "period_debit",
    "period_credit",
    "closing_debit",
    "closing_credit",
  ] as const;
  return (
    <div className="overflow-hidden rounded-2xl bg-white">
      <div className="overflow-x-auto">
      <table className="w-full min-w-[1240px] table-fixed border-collapse text-sm tabular-nums">
        <colgroup>
          <col className="w-[100px]" />
          <col className="w-[300px]" />
          {cols.map((col) => <col key={col} className="w-[140px]" />)}
        </colgroup>
        <thead className="bg-slate-100/90 text-slate-700">
          <tr>
            <th rowSpan={2} className="border-b border-slate-200 px-4 py-3 text-right text-xs font-bold">
              الكود
            </th>
            <th rowSpan={2} className="border-b border-slate-200 px-4 py-3 text-right text-xs font-bold">
              الحساب
            </th>
            {["أول الفترة", "الحركة", "آخر الفترة"].map((x) => (
              <th key={x} colSpan={2} className="border-b border-slate-200 px-3 py-3 text-center text-xs font-extrabold first:border-r first:border-slate-200">
                {x}
              </th>
            ))}
          </tr>
          <tr>
            {["مدين", "دائن", "مدين", "دائن", "مدين", "دائن"].map((x, i) => (
              <th key={i} className={`border-b border-slate-200 px-3 py-2 text-center text-[11px] font-semibold ${i % 2 === 0 ? "border-r border-slate-200" : ""}`}>
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.length === 0 ? (
            <tr><td colSpan={8} className="p-10 text-center text-slate-500"><span className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100"><BookOpen className="h-5 w-5 text-slate-400" /></span><span className="font-semibold text-slate-700">لا توجد حركة مالية في الفترة المحددة</span><span className="mt-1 block text-xs">جرّب تغيير الفترة أو الفرع المحدد.</span></td></tr>
          ) : data.rows.map((row) => (
            <tr key={row.id} className={`border-b border-slate-100 transition-colors ${row.group ? "bg-slate-50 font-bold text-slate-800" : "text-slate-600 hover:bg-indigo-50/50"}`}>
              <td className="px-4 py-3 text-right"><span className={`inline-flex min-w-10 justify-center rounded-md px-2 py-1 font-mono text-xs ${row.group ? "bg-indigo-100 text-indigo-800" : "bg-slate-100 text-slate-600"}`}>{row.code}</span></td>
              <td className="px-4 py-3 text-right">
                {row.group ? (
                  <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-sm bg-indigo-500" />{row.name}</span>
                ) : (
                  <span className="font-medium text-indigo-700">
                    {row.name}
                  </span>
                )}
              </td>
              {cols.map((col) => (
              <td key={col} className={`px-3 py-3 text-center text-[13px] ${cols.indexOf(col) % 2 === 0 ? "border-r border-slate-100" : ""} ${row.group ? "font-semibold text-slate-700" : "text-slate-600"}`} dir="ltr">
                  <Amount value={row[col]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-indigo-200 bg-indigo-50/70 font-extrabold text-slate-900">
          <tr>
            <td colSpan={2} className="px-4 py-4">
              الإجمالي {data.balanced ? "" : "⚠ الميزان غير متوازن"}
            </td>
            {cols.map((col) => (
              <td key={col} className={`px-3 py-4 text-center ${cols.indexOf(col) % 2 === 0 ? "border-r border-indigo-100" : ""}`}>
                <Amount value={data.totals[col]} />
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
      </div>
    </div>
  );
}
function StatementLines({
  title,
  lines,
  total,
}: {
  title: string;
  lines: StatementLine[];
  total: number;
}) {
  return (
    <section className="mb-5">
      <h3 className="mb-2 text-lg font-bold">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <tbody>
            {lines.map((line) => (
              <tr key={line.account_id} className="border-b">
                <td className="p-2">
                  {line.code} — {line.name}
                </td>
                <td className="p-2 text-left">
                  <Amount value={line.amount} />
                </td>
              </tr>
            ))}
            <tr className="font-bold">
              <td className="p-2">إجمالي {title}</td>
              <td className="p-2 text-left">
                <Amount value={total} />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
function IncomeStatement({ data }: { data: IncomeStatementData }) {
  return (
    <div className="rounded-2xl border bg-white p-5">
      <StatementLines
        title="الإيرادات"
        lines={data.revenue.lines}
        total={data.revenue.total}
      />
      <StatementLines
        title="تكلفة المبيعات"
        lines={data.cost_of_sales.lines}
        total={data.cost_of_sales.total}
      />
      <div className="border-y py-3 font-bold">
        مجمل الربح{" "}
        <span className="float-left">
          <Amount value={data.gross_profit} />
        </span>
      </div>
      <StatementLines
        title="المصروفات"
        lines={data.expenses.lines}
        total={data.expenses.total}
      />
      <div
        className={`mt-3 rounded-lg p-4 font-extrabold ${data.net_profit < 0 ? "bg-rose-50 text-rose-700" : "bg-indigo-50 text-indigo-900"}`}
      >
        {data.net_profit < 0 ? "صافي خسارة" : "صافي الربح"}
        <span className="float-left">
          <Amount value={data.net_profit} />
        </span>
      </div>
    </div>
  );
}
function grouped(lines: StatementLine[]) {
  const groups = new Map<string, StatementLine[]>();
  lines.forEach((line) => {
    const key = line.parent_code
      ? `${line.parent_code} — ${line.parent_name ?? ""}`
      : "";
    groups.set(key, [...(groups.get(key) ?? []), line]);
  });
  return [...groups.entries()];
}
function BalanceSheet({ data }: { data: BalanceSheetData }) {
  const section = (
    title: string,
    lines: StatementLine[],
    total: number,
    unclosed?: number,
  ) => (
    <section className="rounded-xl border p-4">
      <h3 className="mb-3 text-lg font-bold">{title}</h3>
      {grouped(lines).map(([name, items]) => (
        <div key={name} className="mb-3">
          {name && <h4 className="font-semibold text-slate-600">{name}</h4>}
          {items.map((line) => (
            <div
              key={line.account_id}
              className="flex justify-between border-b py-2 text-sm"
            >
              <span>
                {line.code} — {line.name}
              </span>
              <Amount value={line.amount} />
            </div>
          ))}
        </div>
      ))}
      {unclosed !== undefined && (
        <div className="flex justify-between border-t py-2 font-medium">
          أرباح (خسائر) لم تُقفل <Amount value={unclosed} />
        </div>
      )}
      <div className="flex justify-between border-t-2 pt-3 font-bold">
        الإجمالي <Amount value={total} />
      </div>
    </section>
  );
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-4">
        {section("الأصول", data.assets.lines, data.assets.total)}
        <div className="rounded-xl bg-slate-50 p-4 font-bold">
          إجمالي الأصول{" "}
          <span className="float-left">
            <Amount value={data.assets.total} />
          </span>
        </div>
      </div>
      <div className="space-y-4">
        {section("الخصوم", data.liabilities.lines, data.liabilities.total)}
        {section(
          "حقوق الملكية",
          data.equity.lines,
          data.equity.total,
          data.equity.unclosed_earnings,
        )}
        <div className="rounded-xl bg-slate-50 p-4 font-bold">
          إجمالي الخصوم وحقوق الملكية{" "}
          <span className="float-left">
            <Amount value={data.total_liabilities_and_equity} />
          </span>
        </div>
      </div>
      <div
        className={`md:col-span-2 rounded-xl p-4 font-bold ${data.balanced ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}
      >
        {data.balanced
          ? "المركز المالي متوازن"
          : `المركز المالي غير متوازن — الفرق ${money(data.difference)}`}
      </div>
    </div>
  );
}
