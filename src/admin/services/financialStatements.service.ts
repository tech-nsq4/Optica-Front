import { api } from "@/shared/services/api";

export type StatementName =
  | "trial-balance"
  | "income-statement"
  | "balance-sheet";
export interface StatementFilters {
  from?: string;
  to?: string;
  as_of?: string;
  branch_id?: number;
  include_zero?: 0 | 1;
}
export interface StatementMeta {
  statement: StatementName;
  from?: string;
  to?: string;
  as_of?: string;
  branch_ids: number[] | null;
  auto_journal_started: boolean;
  auto_journal_started_at: string | null;
  currency: "SAR";
  amounts_unit: "halalas";
}
export interface StatementLine {
  account_id: number;
  code: string;
  name: string;
  parent_code?: string | null;
  parent_name?: string | null;
  amount: number;
}
export interface TrialBalanceRow {
  id: number;
  code: string;
  name: string;
  type: string;
  parent_id: number | null;
  group: boolean;
  depth: number;
  opening_debit: number;
  opening_credit: number;
  period_debit: number;
  period_credit: number;
  closing_debit: number;
  closing_credit: number;
}
export interface TrialBalanceData extends StatementMeta {
  rows: TrialBalanceRow[];
  totals: Omit<
    TrialBalanceRow,
    "id" | "code" | "name" | "type" | "parent_id" | "group" | "depth"
  >;
  balanced: boolean;
}
export interface IncomeStatementData extends StatementMeta {
  revenue: { lines: StatementLine[]; total: number };
  cost_of_sales: { lines: StatementLine[]; total: number };
  gross_profit: number;
  expenses: { lines: StatementLine[]; total: number };
  net_profit: number;
}
export interface BalanceSheetData extends StatementMeta {
  assets: { lines: StatementLine[]; total: number };
  liabilities: { lines: StatementLine[]; total: number };
  equity: { lines: StatementLine[]; unclosed_earnings: number; total: number };
  total_liabilities_and_equity: number;
  difference: number;
  balanced: boolean;
}
function query(params: StatementFilters): string {
  const values = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") values.set(key, String(value));
  });
  const result = values.toString();
  return result ? `?${result}` : "";
}

export const financialStatementsService = {
  getTrialBalance: (filters: StatementFilters) =>
    api.get<TrialBalanceData | { data: TrialBalanceData }>(
      `subscriber/journal/statements/trial-balance${query(filters)}`,
    ).then(unwrap),
  getIncomeStatement: (filters: StatementFilters) =>
    api.get<IncomeStatementData | { data: IncomeStatementData }>(
      `subscriber/journal/statements/income-statement${query(filters)}`,
    ).then(unwrap),
  getBalanceSheet: (filters: StatementFilters) =>
    api.get<BalanceSheetData | { data: BalanceSheetData }>(
      `subscriber/journal/statements/balance-sheet${query(filters)}`,
    ).then(unwrap),
  export: (statement: StatementName, filters: StatementFilters) =>
    api.getBlob(
      `subscriber/journal/statements/${statement}/export${query(filters)}`,
      { headers: { Accept: "text/csv" } },
    ),
};

function unwrap<T>(response: T | { data: T }): T {
  return typeof response === "object" && response !== null && "data" in response
    ? response.data
    : (response as T);
}
