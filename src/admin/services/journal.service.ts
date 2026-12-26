import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AccountType =
  | "asset"
  | "liability"
  | "equity"
  | "revenue"
  | "expense";

export interface LedgerAccount {
  id: number;
  code: string;
  name: string;
  type: AccountType;
  parent_code: string | null;
  parent_id: number | null;
  treasury: string | null;
  role: string | null;
  active: boolean;
  group: boolean;
  is_system: boolean;
  journal_balance: number; // هللات
  operational: number; // هللات
  balance: number; // هللات
  created_at: string;
}

export interface JournalEntryLine {
  id?: number;
  account_id: number;
  account?: LedgerAccount;
  debit: number; // هللات
  credit: number; // هللات
  description?: string | null;
}

export interface JournalEntry {
  id: number;
  number: string; // e.g. "JE-0001"
  branch_id: number;
  entry_date: string; // YYYY-MM-DD
  notes: string;
  voided_at: string | null;
  void_reason: string | null;
  lines: JournalEntryLine[];
  created_at: string;
  updated_at: string;
  is_auto?: boolean;
  source_type?: string | null;
  source_id?: number | null;
  reverses_entry_id?: number | null;
}

export interface AutomaticJournalOpeningEntry {
  id: number;
  number: string;
  branch_id: number;
  entry_date: string;
  notes: string;
  is_auto: boolean;
  source_type: string;
  source_id: number;
  reverses_entry_id: number | null;
  total: number;
  voided: boolean;
  lines: Array<{
    code: string;
    account_name: string;
    debit: number;
    credit: number;
    description: string;
  }>;
}

export interface AutomaticJournalStatusResponse {
  message: string;
  data: {
    started: boolean;
    started_at: string | null;
    opening_entries: AutomaticJournalOpeningEntry[];
  };
}

export type AutomaticJournalStartResponse = AutomaticJournalStatusResponse;

export interface LedgerLine {
  entry_id: number;
  number: string;
  entry_date: string;
  notes: string;
  description: string;
  debit: number; // هللات
  credit: number; // هللات
  balance: number; // هللات (running balance)
}

export interface LedgerStatementResponse {
  message: string;
  data: {
    account: LedgerAccount;
    opening: number; // هللات
    closing: number; // هللات
    lines: LedgerLine[];
    accounts: LedgerAccount[];
  };
}

export interface JournalEntryResponse {
  message: string;
  data: {
    entry: JournalEntry;
  };
}

export interface JournalTemplateLine {
  account_id: number;
  code: string;
  name: string;
  is_active: boolean;
  side: "debit" | "credit";
  amount: number | null;
  description: string | null;
}

export interface JournalTemplate {
  id: number;
  name: string;
  notes: string | null;
  lines: JournalTemplateLine[];
  has_fixed_amounts: boolean;
  created_by: { id: number; name: string } | null;
  created_at: string;
  updated_at: string;
}

export interface JournalTemplateLinePayload {
  account_id: number;
  side: "debit" | "credit";
  amount: number | null;
  description?: string | null;
}

export interface JournalTemplatePayload {
  name?: string;
  notes?: string | null;
  lines?: JournalTemplateLinePayload[];
}

export interface JournalTemplatesResponse {
  message: string;
  data: { templates: JournalTemplate[] };
}

export interface JournalTemplateResponse {
  message: string;
  data: { template: JournalTemplate };
}

export interface JournalIndexResponse {
  message: string;
  data: {
    entries: JournalEntry[];
    accounts: LedgerAccount[];
    locked_until: string; // YYYY-MM-DD أو فارغ
  };
}

export interface FiscalYearClosing {
  id: number;
  year: number;
  closed_through: string;
  status: "closed" | "reopened";
  net_profit: number;
  closed_at: string;
  closed_by: { id: number; name: string } | null;
  reopened_at: string | null;
  reopened_by: { id: number; name: string } | null;
  reopen_reason: string | null;
}

export interface FiscalYearsResponse {
  message?: string;
  data: {
    closed_through: string | null;
    next_year: number | null;
    closings: FiscalYearClosing[];
  };
}

export interface FiscalYearPreview {
  year: number;
  from: string;
  to: string;
  branches: Array<{
    branch_id: number;
    code: string | null;
    name: string;
    revenue: number;
    expenses: number;
    net_profit: number;
  }>;
  revenue: number;
  expenses: number;
  net_profit: number;
  retained_earnings_account: { id: number; code: string; name: string };
}

export interface FiscalYearPreviewResponse {
  message?: string;
  data: FiscalYearPreview;
}
export interface FiscalYearActionClosing {
  id: number;
  year: number;
  status: "closed" | "reopened";
  net_profit: number;
  entries: Array<{
    id: number;
    number: string;
    branch_id: number;
    total: number;
    voided: boolean;
  }>;
}
export interface CloseFiscalYearResponse {
  message: string;
  data: { closing: FiscalYearActionClosing };
}
export interface ReopenFiscalYearResponse {
  message: string;
  data: {
    closing: FiscalYearActionClosing & {
      reopened_at: string;
      reopened_by: { id: number; name: string };
      reopen_reason: string;
    };
  };
}
export interface ReopenFiscalYearPayload {
  reason: string;
}

export type BankReconciliationStatus = "open" | "closed";
export interface BankReconciliationRecord {
  id: number;
  account: { id: number; code: string; name: string };
  month: string;
  period_from: string;
  period_to: string;
  statement_opening: number;
  statement_closing: number;
  original_filename: string | null;
  status: BankReconciliationStatus;
  book_balance: number | null;
  outstanding_deposits: number | null;
  outstanding_withdrawals: number | null;
  created_by: { id: number; name: string };
  created_at: string;
  closed_at: string | null;
  closed_by: { id: number; name: string } | null;
}
export interface BankReconciliationListItem extends BankReconciliationRecord {
  lines_count: number;
  matched_lines_count: number;
}
export interface BankReconciliationsResponse {
  message: string;
  data: { reconciliations: BankReconciliationListItem[] };
}
export interface BankBookLine {
  id: number;
  entry_id: number;
  entry_number: string;
  entry_date: string;
  description: string;
  source_type: string | null;
  branch_id: number;
  amount: number;
}
export interface BankStatementLine {
  id: number;
  line_date: string;
  description: string;
  reference: string | null;
  amount: number;
  match_type: "auto" | "manual" | null;
  book_line: BankBookLine | null;
}
export interface ClearedBankBookLine extends BankBookLine {
  reason: string | null;
}
export interface BankReconciliationDetail {
  reconciliation: BankReconciliationRecord;
  summary: {
    statement_opening: number;
    statement_closing: number;
    outstanding_deposits: number;
    outstanding_withdrawals: number;
    adjusted_bank_balance: number;
    book_balance: number;
    difference: number;
    statement_lines: number;
    matched_lines: number;
    unmatched_lines: number;
    unmatched_statement_total: number;
  };
  statement_lines: BankStatementLine[];
  outstanding_book_lines: BankBookLine[];
  cleared_book_lines: ClearedBankBookLine[];
}
export interface BankReconciliationDetailResponse {
  message: string;
  data: BankReconciliationDetail;
}
export interface BankStatementJsonLine {
  date: string;
  amount: number;
  description: string;
  reference?: string;
}
export interface CreateBankReconciliationPayload {
  month: string;
  account_id?: number | null;
  statement_opening: number;
  statement_closing: number;
  lines?: BankStatementJsonLine[];
}
export interface BankReconciliationMatchPayload {
  statement_line_id: number;
  journal_line_id: number;
}
export interface BankReconciliationUnmatchPayload {
  statement_line_id: number;
}
export interface BankReconciliationClearPayload {
  journal_line_id: number;
  reason?: string;
}
export interface BankReconciliationUnclearPayload {
  journal_line_id: number;
}
export interface BankReconciliationUploadCsvPayload {
  month: string;
  account_id?: number | null;
  statement_opening: number;
  statement_closing: number;
  file: File;
}
export interface BankReconciliationMutationResponse extends BankReconciliationDetailResponse {
  matched?: number;
}

export interface AccountsListResponse {
  message: string;
  data: {
    accounts: LedgerAccount[];
  };
}

export interface AccountDetailResponse {
  message: string;
  data: {
    account: LedgerAccount;
  };
}

// ─── Query params ─────────────────────────────────────────────────────────────

export interface JournalIndexParams {
  branch_id?: number;
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
}

export interface LedgerStatementParams {
  account_id: number;
  branch_id?: number;
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
}

// ─── Payloads ─────────────────────────────────────────────────────────────────

export interface CreateAccountPayload {
  code: string;
  name: string;
  type: AccountType;
  parent_code: string;
  treasury?: string | null;
  role?: string | null;
  active?: boolean | "1" | "0";
}

export interface UpdateAccountPayload {
  code?: string;
  name?: string;
  type?: AccountType;
  parent_code?: string;
  treasury?: string | null;
  role?: string | null;
  active?: boolean | "1" | "0";
}

export interface CreateJournalEntryPayload {
  branch_id: number;
  entry_date: string; // YYYY-MM-DD
  notes: string;
  lines: Array<{
    account_id: number;
    debit: number;
    credit: number;
    description?: string | null;
    employee?: string | null;
    branch_id?: number | null;
  }>;
}

export interface VoidEntryPayload {
  reason: string;
}

// ─── Service ──────────────────────────────────────────────────────────────────

function buildQuery(params: Record<string, unknown>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const journalService = {
  getTemplates: () =>
    api.get<JournalTemplatesResponse>("subscriber/journal/templates"),
  createTemplate: (payload: JournalTemplatePayload) =>
    api.post<JournalTemplateResponse>("subscriber/journal/templates", payload),
  updateTemplate: (id: number, payload: JournalTemplatePayload) =>
    api.put<JournalTemplateResponse>(
      `subscriber/journal/templates/${id}`,
      payload,
    ),
  deleteTemplate: (id: number) =>
    api.delete<{ message: string }>(`subscriber/journal/templates/${id}`),
  getBankReconciliations: () =>
    api.get<BankReconciliationsResponse>(
      "subscriber/journal/bank-reconciliations",
    ),
  getBankReconciliation: (id: number) =>
    api.get<BankReconciliationDetailResponse>(
      `subscriber/journal/bank-reconciliations/${id}`,
    ),
  createBankReconciliation: (payload: CreateBankReconciliationPayload) =>
    api.post<BankReconciliationMutationResponse>(
      "subscriber/journal/bank-reconciliations",
      payload,
    ),
  uploadBankReconciliationCsv: ({
    file,
    ...fields
  }: BankReconciliationUploadCsvPayload) => {
    const body = new FormData();
    body.append("file", file);
    body.append("month", fields.month);
    body.append("statement_opening", String(fields.statement_opening));
    body.append("statement_closing", String(fields.statement_closing));
    if (fields.account_id != null)
      body.append("account_id", String(fields.account_id));
    return api.post<BankReconciliationMutationResponse>(
      "subscriber/journal/bank-reconciliations",
      body,
    );
  },
  autoMatchBankReconciliation: (id: number) =>
    api.post<BankReconciliationMutationResponse>(
      `subscriber/journal/bank-reconciliations/${id}/auto-match`,
      undefined,
    ),
  matchBankReconciliation: (
    id: number,
    payload: BankReconciliationMatchPayload,
  ) =>
    api.post<BankReconciliationMutationResponse>(
      `subscriber/journal/bank-reconciliations/${id}/match`,
      payload,
    ),
  unmatchBankReconciliation: (
    id: number,
    payload: BankReconciliationUnmatchPayload,
  ) =>
    api.post<BankReconciliationMutationResponse>(
      `subscriber/journal/bank-reconciliations/${id}/unmatch`,
      payload,
    ),
  clearBankReconciliationLine: (
    id: number,
    payload: BankReconciliationClearPayload,
  ) =>
    api.post<BankReconciliationMutationResponse>(
      `subscriber/journal/bank-reconciliations/${id}/clear`,
      payload,
    ),
  unclearBankReconciliationLine: (
    id: number,
    payload: BankReconciliationUnclearPayload,
  ) =>
    api.post<BankReconciliationMutationResponse>(
      `subscriber/journal/bank-reconciliations/${id}/unclear`,
      payload,
    ),
  closeBankReconciliation: (id: number) =>
    api.post<BankReconciliationMutationResponse>(
      `subscriber/journal/bank-reconciliations/${id}/close`,
      undefined,
    ),
  reopenBankReconciliation: (id: number) =>
    api.post<BankReconciliationMutationResponse>(
      `subscriber/journal/bank-reconciliations/${id}/reopen`,
      undefined,
    ),
  deleteBankReconciliation: (id: number) =>
    api.delete<{ message: string }>(
      `subscriber/journal/bank-reconciliations/${id}`,
    ),
  getFiscalYears: () =>
    api.get<FiscalYearsResponse>("subscriber/journal/fiscal-years"),
  previewFiscalYear: (year: number) =>
    api.get<FiscalYearPreviewResponse>(
      `subscriber/journal/fiscal-years/preview?year=${year}`,
    ),
  closeFiscalYear: (year: number) =>
    api.post<CloseFiscalYearResponse>("subscriber/journal/fiscal-years", {
      year,
    }),
  reopenFiscalYear: (id: number, payload: ReopenFiscalYearPayload) =>
    api.post<ReopenFiscalYearResponse>(
      `subscriber/journal/fiscal-years/${id}/reopen`,
      payload,
    ),
  getAutomaticStatus: () =>
    api.get<AutomaticJournalStatusResponse>("subscriber/journal/auto"),
  startAutomatic: () =>
    api.post<AutomaticJournalStartResponse>(
      "subscriber/journal/auto/start",
      undefined,
    ),
  /**
   * GET /subscriber/journal
   * Query: branch_id, from, to
   */
  getIndex: (params: JournalIndexParams = {}) =>
    api.get<JournalIndexResponse>(
      `subscriber/journal${buildQuery(params as Record<string, unknown>)}`,
    ),

  /**
   * GET /subscriber/journal/accounts
   * List all accounts
   */
  getAccounts: () =>
    api.get<AccountsListResponse>("subscriber/journal/accounts"),

  /**
   * POST /subscriber/journal/accounts
   * Create new account
   */
  createAccount: (payload: CreateAccountPayload) =>
    api.post<AccountDetailResponse>("subscriber/journal/accounts", payload),

  /**
   * PUT /subscriber/journal/accounts/:id
   * Update existing account
   */
  updateAccount: (id: number, payload: UpdateAccountPayload) =>
    api.put<AccountDetailResponse>(
      `subscriber/journal/accounts/${id}`,
      payload,
    ),

  /**
   * GET /subscriber/journal/ledger
   * Get ledger statement for an account
   */
  getLedgerStatement: (params: LedgerStatementParams) =>
    api.get<LedgerStatementResponse>(
      `subscriber/journal/ledger${buildQuery(params as unknown as Record<string, unknown>)}`,
    ),

  /**
   * POST /subscriber/journal/entries
   * Create journal entry
   */
  createEntry: (payload: CreateJournalEntryPayload) =>
    api.post<JournalEntryResponse>("subscriber/journal/entries", payload),

  /**
   * GET /subscriber/journal/entries/:id
   * Get journal entry details
   */
  getEntry: (id: number) =>
    api.get<JournalEntryResponse>(`subscriber/journal/entries/${id}`),

  /**
   * POST /subscriber/journal/entries/:id/void
   * Void journal entry
   */
  voidEntry: (id: number, payload: VoidEntryPayload) =>
    api.post<JournalEntryResponse>(
      `subscriber/journal/entries/${id}/void`,
      payload,
    ),
};
