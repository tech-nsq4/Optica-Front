import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ExpenseCategory = "rent" | "salaries" | "utilities" | "maintenance" | "marketing" | "supplies" | "other";
export type ExpenseMethod = "cash" | "card" | "transfer";

export interface ExpenseCategoryItem {
  key: ExpenseCategory;
  label: string;
}

export interface ExpenseBranch {
  id: number;
  code: string;
  name: string;
}

export interface Expense {
  id: number;
  branch_id: number;
  branch: ExpenseBranch;
  expense_date: string; // YYYY-MM-DD
  category: string; // Category key or Arabic label
  category_label: string;
  description: string;
  amount: number; // هللات
  tax: number; // هللات
  total: number; // هللات
  method: ExpenseMethod;
  method_label: string;
  reference: string | null;
  created_at: string;
  updated_at: string;
}

export interface CategorySummary {
  category: string;
  category_key: string;
  count: number;
  net: number; // هللات
  tax: number; // هللات
  total: number; // هللات
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface ExpenseCategoriesResponse {
  message: string;
  data: {
    categories: ExpenseCategoryItem[];
  };
}

export interface ExpensesListResponse {
  message: string;
  data: {
    expenses: Expense[];
    locked_until: string;
    total_net: number; // هللات
    total_tax: number; // هللات
    total_gross: number; // هللات
    by_category: CategorySummary[];
  };
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface ExpenseDetailResponse {
  message: string;
  data: {
    expense: Expense;
  };
}

// ─── Query params ─────────────────────────────────────────────────────────────

export interface ExpensesListParams {
  branch_id?: number;
  category?: string;
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
  per_page?: number;
  page?: number;
}

// ─── Payloads ─────────────────────────────────────────────────────────────────

export interface CreateExpensePayload {
  branch_id: number;
  expense_date: string; // YYYY-MM-DD
  category: string; // Key or Arabic label
  description: string;
  amount: number; // هللات
  tax: number; // هللات
  method: ExpenseMethod;
  reference?: string | null;
}

export interface UpdateExpensePayload {
  expense_date?: string;
  category?: string;
  description?: string;
  amount?: number; // هللات
  tax?: number; // هللات
  method?: ExpenseMethod;
  reference?: string | null;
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

export const expensesService = {
  /**
   * GET /subscriber/expenses/categories
   * Get available expense categories
   */
  getCategories: () =>
    api.get<ExpenseCategoriesResponse>("subscriber/expenses/categories"),

  /**
   * GET /subscriber/expenses
   * Query: branch_id, category, from, to, per_page
   */
  list: (params: ExpensesListParams = {}) =>
    api.get<ExpensesListResponse>(
      `subscriber/expenses${buildQuery(params as Record<string, unknown>)}`
    ),

  /**
   * GET /subscriber/expenses/:id
   * Get single expense details
   */
  get: (id: number) =>
    api.get<ExpenseDetailResponse>(`subscriber/expenses/${id}`),

  /**
   * POST /subscriber/expenses
   * Create new expense
   */
  create: (payload: CreateExpensePayload) =>
    api.post<ExpenseDetailResponse>("subscriber/expenses", payload),

  /**
   * PUT /subscriber/expenses/:id
   * Update existing expense
   */
  update: (id: number, payload: UpdateExpensePayload) =>
    api.put<ExpenseDetailResponse>(`subscriber/expenses/${id}`, payload),

  /**
   * DELETE /subscriber/expenses/:id
   * Delete expense
   */
  delete: (id: number) =>
    api.delete<{ message: string }>(`subscriber/expenses/${id}`),
};
