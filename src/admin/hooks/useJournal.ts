import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  journalService,
  type JournalIndexParams,
  type LedgerStatementParams,
  type CreateAccountPayload,
  type CreateJournalEntryPayload,
  type VoidEntryPayload,
} from "@/admin/services/journal.service";
import { useBranchContext } from "./useBranchContext";

const BASE_KEY = ["admin", "journal"] as const;

// ─── Journal index ────────────────────────────────────────────────────────────

export function useJournalIndex(params: JournalIndexParams = {}) {
  const branchId = useBranchContext();

  return useQuery({
    queryKey: [...BASE_KEY, "index", branchId, params],
    queryFn: () =>
      journalService.getIndex({ ...params, branch_id: branchId ?? undefined }),
    enabled: !!branchId,
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });
}

// ─── Accounts list ────────────────────────────────────────────────────────────

export function useAccounts() {
  return useQuery({
    queryKey: [...BASE_KEY, "accounts"],
    queryFn: () => journalService.getAccounts(),
    staleTime: 1000 * 60 * 5,
  });
}

// ─── Ledger statement ─────────────────────────────────────────────────────────

export function useLedgerStatement(params: LedgerStatementParams) {
  const branchId = useBranchContext();

  return useQuery({
    queryKey: [...BASE_KEY, "ledger", params.account_id, branchId, params],
    queryFn: () =>
      journalService.getLedgerStatement({
        ...params,
        branch_id: branchId ?? undefined,
      }),
    enabled: !!branchId && params.account_id > 0,
    staleTime: 1000 * 30,
  });
}

// ─── Create account ───────────────────────────────────────────────────────────

export function useCreateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAccountPayload) =>
      journalService.createAccount(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Create journal entry ─────────────────────────────────────────────────────

export function useCreateJournalEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateJournalEntryPayload) =>
      journalService.createEntry(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}

// ─── Get journal entry ────────────────────────────────────────────────────────

export function useJournalEntry(id: number | undefined) {
  return useQuery({
    queryKey: [...BASE_KEY, "entry", id],
    queryFn: () => journalService.getEntry(id!),
    enabled: id !== undefined && id > 0,
    staleTime: 1000 * 60,
  });
}

// ─── Void journal entry ───────────────────────────────────────────────────────

export function useVoidJournalEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: VoidEntryPayload }) =>
      journalService.voidEntry(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
    },
  });
}
