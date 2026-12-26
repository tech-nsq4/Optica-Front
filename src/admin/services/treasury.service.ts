import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type TreasuryAccount = "cash" | "bank" | "cards" | "providers";
export type TreasuryKind = "in" | "out" | "transfer";
export type TreasuryProvider = "تمارا" | "تابي";

export interface TreasuryAccountSummary {
  in: number; // هللات
  out: number; // هللات
  net: number; // هللات
  opening: number; // هللات
  closing: number; // هللات
}

export interface TreasuryEntry {
  id: number;
  branch_id: number;
  entry_date: string; // YYYY-MM-DD
  kind: TreasuryKind;
  account: TreasuryAccount;
  target_account?: TreasuryAccount | null;
  counter_account_id?: number | null;
  counter_account?: { id: number; code: string; name: string } | null;
  amount: number; // هللات
  description: string;
  reference: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProviderSettlement {
  id: number;
  branch_id: number;
  provider: TreasuryProvider;
  settle_date: string; // YYYY-MM-DD
  gross: number; // هللات
  fee: number; // هللات
  fee_tax: number; // هللات
  net: number; // هللات (gross - fee - fee_tax)
  reference: string | null;
  voided_at: string | null;
  void_reason: string | null;
  created_at: string;
  updated_at: string;
}

export type CardNetwork = "mada" | "card";
export interface CardSettlement {
  id: number;
  branch_id: number;
  network: CardNetwork;
  network_label: string;
  settle_date: string;
  gross: number;
  fee: number;
  fee_tax: number;
  net_to_bank: number;
  reference: string | null;
  voided: boolean;
  void_reason: string | null;
  voided_at: string | null;
  voided_by: { id: number; name: string } | null;
  created_by: { id: number; name: string };
  created_at: string;
  branch: { id: number; code: string | null; name: string };
}

export interface CardSettlementBalance {
  branch_id: number;
  code: string;
  name: string;
  mada: number;
  card: number;
}

export interface CardSettlementsParams {
  branch_id?: number;
  network?: CardNetwork;
  from?: string;
  to?: string;
}

export interface CardSettlementsResponse {
  message?: string;
  data: {
    balances: CardSettlementBalance[];
    totals: { mada: number; card: number };
    settlements: CardSettlement[];
  };
}

export interface CreateCardSettlementPayload {
  branch_id: number;
  network: CardNetwork;
  settle_date: string;
  gross: number;
  fee?: number;
  fee_tax?: number;
  reference?: string;
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface TreasurySummaryResponse {
  message: string;
  data: {
    cash: TreasuryAccountSummary;
    bank: TreasuryAccountSummary;
    cards: TreasuryAccountSummary;
    providers: TreasuryAccountSummary;
    insurer_receipts: number; // هللات
    total_net: number; // هللات
    opening_total: number; // هللات
    closing_total: number; // هللات
    locked_until: string; // YYYY-MM-DD or empty
    entries: TreasuryEntry[];
    provider_settlements: ProviderSettlement[];
    card_settlements?: CardSettlement[];
  };
}

export interface TreasuryEntryResponse {
  message: string;
  data: {
    entry: TreasuryEntry;
  };
}

export interface ProviderSettlementResponse {
  message: string;
  data: {
    settlement: ProviderSettlement;
  };
}

export interface PeriodLockResponse {
  message: string;
  data: {
    locked_until: string; // YYYY-MM-DD
  };
}

// ─── Query params ─────────────────────────────────────────────────────────────

export interface TreasurySummaryParams {
  branch_id?: number;
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
}

// ─── Payloads ─────────────────────────────────────────────────────────────────

export interface CreateTreasuryEntryPayload {
  branch_id: number;
  entry_date: string; // YYYY-MM-DD
  kind: TreasuryKind;
  account: TreasuryAccount;
  target_account?: TreasuryAccount | null; // Required only if kind = "transfer"
  counter_account_id?: number | null;
  amount: number; // هللات
  description: string;
  reference?: string | null;
}

export type UpdateTreasuryEntryPayload = Partial<
  Omit<CreateTreasuryEntryPayload, "branch_id">
>;

export interface CreateProviderSettlementPayload {
  branch_id: number;
  provider: TreasuryProvider;
  settle_date: string; // YYYY-MM-DD
  gross: number; // هللات
  fee: number; // هللات
  fee_tax: number; // هللات
  reference?: string | null;
}

export interface VoidSettlementPayload {
  reason: string;
}

export interface VoidCardSettlementPayload { reason: string }

export interface PeriodLockPayload {
  date: string; // YYYY-MM-DD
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

export const treasuryService = {
  /**
   * GET /subscriber/treasury
   * Query: branch_id, from, to
   */
  getSummary: (params: TreasurySummaryParams = {}) =>
    api.get<TreasurySummaryResponse>(
      `subscriber/treasury${buildQuery(params as Record<string, unknown>)}`
    ),

  getCardSettlements: (params: CardSettlementsParams = {}) =>
    api.get<CardSettlementsResponse>(
      `subscriber/treasury/card-settlements${buildQuery(params as Record<string, unknown>)}`
    ),

  createCardSettlement: (payload: CreateCardSettlementPayload) =>
    api.post<{ message: string; data: { settlement: CardSettlement } }>(
      "subscriber/treasury/card-settlements", payload
    ),

  voidCardSettlement: (id: number, payload: VoidCardSettlementPayload) =>
    api.post<{ message: string; data: { settlement: CardSettlement } }>(
      `subscriber/treasury/card-settlements/${id}/void`, payload
    ),

  /**
   * POST /subscriber/treasury/entries
   * Create new treasury entry (in/out/transfer)
   */
  createEntry: (payload: CreateTreasuryEntryPayload) =>
    api.post<TreasuryEntryResponse>("subscriber/treasury/entries", payload),

  /**
   * PUT /subscriber/treasury/entries/:id
   * Update treasury entry
   */
  updateEntry: (id: number, payload: UpdateTreasuryEntryPayload) =>
    api.put<TreasuryEntryResponse>(`subscriber/treasury/entries/${id}`, payload),

  /**
   * DELETE /subscriber/treasury/entries/:id
   * Delete treasury entry
   */
  deleteEntry: (id: number) =>
    api.delete<{ message: string }>(`subscriber/treasury/entries/${id}`),

  /**
   * POST /subscriber/treasury/provider-settlements
   * Settle Tamara/Tabby
   */
  createProviderSettlement: (payload: CreateProviderSettlementPayload) =>
    api.post<ProviderSettlementResponse>(
      "subscriber/treasury/provider-settlements",
      payload
    ),

  /**
   * POST /subscriber/treasury/provider-settlements/:id/void
   * Void provider settlement
   */
  voidSettlement: (id: number, payload: VoidSettlementPayload) =>
    api.post<ProviderSettlementResponse>(
      `subscriber/treasury/provider-settlements/${id}/void`,
      payload
    ),

  /**
   * POST /subscriber/treasury/period-lock
   * Lock accounting period up to a given date
   */
  lockPeriod: (payload: PeriodLockPayload) =>
    api.post<PeriodLockResponse>("subscriber/treasury/period-lock", payload),
};
