import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  expensesService,
  type ExpensesListParams,
  type CreateExpensePayload,
  type UpdateExpensePayload,
} from "@/admin/services/expenses.service";
import { useEffectiveBranchContext as useBranchContext } from "./useBranchContext";
import { useAppStore } from "@/shared/store/useAppStore";

const BASE_KEY = ["admin", "expenses"] as const;

// ─── Expense categories ───────────────────────────────────────────────────────

export function useExpenseCategories() {
  return useQuery({
    queryKey: [...BASE_KEY, "categories"],
    queryFn: () => expensesService.getCategories(),
    staleTime: Infinity, // Categories don't change
  });
}

// ─── Expense list ─────────────────────────────────────────────────────────────

export function useExpenses(params: ExpensesListParams = {}) {
  const branchId   = useBranchContext();
  const isLoggedIn = !!useAppStore((s) => s.adminToken);

  return useQuery({
    queryKey: [...BASE_KEY, "list", branchId, params],
    queryFn:  () => expensesService.list({ ...params, branch_id: branchId }),
    enabled:  isLoggedIn,
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });
}

// ─── Single expense ───────────────────────────────────────────────────────────

export function useExpense(id: number | undefined) {
  return useQuery({
    queryKey: [...BASE_KEY, id],
    queryFn: () => expensesService.get(id!),
    enabled: id !== undefined && id > 0,
    staleTime: 1000 * 60,
  });
}

// ─── Create expense ───────────────────────────────────────────────────────────

export function useCreateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateExpensePayload) =>
      expensesService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Update expense ───────────────────────────────────────────────────────────

export function useUpdateExpense(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateExpensePayload) =>
      expensesService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Delete expense ───────────────────────────────────────────────────────────

export function useDeleteExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => expensesService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}
