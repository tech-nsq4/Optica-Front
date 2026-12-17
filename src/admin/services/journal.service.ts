import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense";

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
  branch_id: number;
  entry_date: string; // YYYY-MM-DD
  notes: string;
  voided_at: string | null;
  void_reason: string | null;
  lines: JournalEntryLine[];
  created_at: string;
  updated_at: string;
}

export interface LedgerTransaction {
  id: number;
  entry_id: number;
  entry_date: string;
  notes: string;
  account_id: number;
  account_code: string;
  account_name: string;
  debit: number; // هللات
  credit: number; // هللات
  balance: number; // هللات (running balance)
  voided_at: string | null;
  created_at: string;
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface JournalIndexResponse {
  message: string;
  data: {
    entries: JournalEntry[];
    accounts: LedgerAccount[];
    locked_until: string; // YYYY-MM-DD or empty
  };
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

export interface LedgerStatementResponse {
  message: string;
  data: {
    account: LedgerAccount;
    transactions: LedgerTransaction[];
    opening_balance: number; // هللات
    closing_balance: number; // هللات
  };
}

export interface JournalEntryResponse {
  message: string;
  data: {
    entry: JournalEntry;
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
  parent_id: number;
  active?: boolean;
}

export interface CreateJournalEntryPayload {
  branch_id: number;
  entry_date: string; // YYYY-MM-DD
  notes: string;
  lines: Array<{
    account_id: number;
    debit: number; // هللات
    credit: number; // هللات
    description?: string | null;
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
  /**
   * GET /subscriber/journal
   * Query: branch_id, from, to
   */
  getIndex: (params: JournalIndexParams = {}) =>
    api.get<JournalIndexResponse>(
      `subscriber/journal${buildQuery(params as Record<string, unknown>)}`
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
   * GET /subscriber/journal/ledger
   * Get ledger statement for an account
   */
  getLedgerStatement: (params: LedgerStatementParams) =>
    api.get<LedgerStatementResponse>(
      `subscriber/journal/ledger${buildQuery(params as unknown as Record<string, unknown>)}`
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
      payload
    ),
};
