import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  journalService,
  type JournalIndexParams,
  type LedgerStatementParams,
  type CreateAccountPayload,
  type UpdateAccountPayload,
  type CreateJournalEntryPayload,
  type VoidEntryPayload,
  type ReopenFiscalYearPayload,
  type BankReconciliationClearPayload,
  type BankReconciliationMatchPayload,
  type BankReconciliationUnclearPayload,
  type BankReconciliationUnmatchPayload,
  type CreateBankReconciliationPayload,
  type BankReconciliationUploadCsvPayload,
  type JournalTemplatePayload,
} from "@/admin/services/journal.service";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useEffectiveBranchContext as useBranchContext } from "./useBranchContext";
import { useAppStore } from "@/shared/store/useAppStore";

const BASE_KEY = ["admin", "journal"] as const;
const BANK_RECONCILIATIONS_KEY = [...BASE_KEY, "bank-reconciliations"] as const;
const TEMPLATES_KEY = [...BASE_KEY, "templates"] as const;

export function useJournalTemplates(enabled = true) {
  const isLoggedIn = !!useAppStore((state) => state.adminToken);
  return useQuery({
    queryKey: TEMPLATES_KEY,
    queryFn: () => journalService.getTemplates(),
    enabled: isLoggedIn && enabled,
    staleTime: 30_000,
  });
}

export function useCreateJournalTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: JournalTemplatePayload) =>
      journalService.createTemplate(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TEMPLATES_KEY }),
  });
}

export function useUpdateJournalTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: JournalTemplatePayload;
    }) => journalService.updateTemplate(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TEMPLATES_KEY }),
  });
}

export function useDeleteJournalTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => journalService.deleteTemplate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TEMPLATES_KEY }),
  });
}

export function useBankReconciliations(enabled = true) {
  const isLoggedIn = !!useAppStore((state) => state.adminToken);
  return useQuery({
    queryKey: BANK_RECONCILIATIONS_KEY,
    queryFn: () => journalService.getBankReconciliations(),
    enabled: isLoggedIn && enabled,
    staleTime: 30_000,
  });
}

export function useBankReconciliation(id: number | null, enabled = true) {
  const isLoggedIn = !!useAppStore((state) => state.adminToken);
  return useQuery({
    queryKey: [...BANK_RECONCILIATIONS_KEY, "detail", id],
    queryFn: () => journalService.getBankReconciliation(id!),
    enabled: isLoggedIn && enabled && id !== null,
    staleTime: 15_000,
  });
}

function useBankReconciliationMutation<TVariables>(
  mutationFn: (
    variables: TVariables,
  ) => ReturnType<typeof journalService.autoMatchBankReconciliation>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (response) => {
      const id = response.data.reconciliation.id;
      qc.setQueryData([...BANK_RECONCILIATIONS_KEY, "detail", id], response);
      qc.invalidateQueries({ queryKey: BANK_RECONCILIATIONS_KEY });
      qc.invalidateQueries({ queryKey: [...BASE_KEY, "index"] });
      qc.invalidateQueries({ queryKey: [...BASE_KEY, "statement"] });
    },
  });
}

export function useCreateBankReconciliation() {
  return useBankReconciliationMutation(
    (payload: CreateBankReconciliationPayload) =>
      journalService.createBankReconciliation(payload),
  );
}

export function useUploadBankReconciliationCsv() {
  return useBankReconciliationMutation(
    (payload: BankReconciliationUploadCsvPayload) =>
      journalService.uploadBankReconciliationCsv(payload),
  );
}

export function useAutoMatchBankReconciliation() {
  return useBankReconciliationMutation((id: number) =>
    journalService.autoMatchBankReconciliation(id),
  );
}

export function useMatchBankReconciliation() {
  return useBankReconciliationMutation(
    ({
      id,
      payload,
    }: {
      id: number;
      payload: BankReconciliationMatchPayload;
    }) => journalService.matchBankReconciliation(id, payload),
  );
}

export function useUnmatchBankReconciliation() {
  return useBankReconciliationMutation(
    ({
      id,
      payload,
    }: {
      id: number;
      payload: BankReconciliationUnmatchPayload;
    }) => journalService.unmatchBankReconciliation(id, payload),
  );
}

export function useClearBankReconciliationLine() {
  return useBankReconciliationMutation(
    ({
      id,
      payload,
    }: {
      id: number;
      payload: BankReconciliationClearPayload;
    }) => journalService.clearBankReconciliationLine(id, payload),
  );
}

export function useUnclearBankReconciliationLine() {
  return useBankReconciliationMutation(
    ({
      id,
      payload,
    }: {
      id: number;
      payload: BankReconciliationUnclearPayload;
    }) => journalService.unclearBankReconciliationLine(id, payload),
  );
}

export function useCloseBankReconciliation() {
  return useBankReconciliationMutation((id: number) =>
    journalService.closeBankReconciliation(id),
  );
}

export function useReopenBankReconciliation() {
  return useBankReconciliationMutation((id: number) =>
    journalService.reopenBankReconciliation(id),
  );
}

export function useDeleteBankReconciliation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => journalService.deleteBankReconciliation(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BANK_RECONCILIATIONS_KEY });
      qc.invalidateQueries({ queryKey: [...BASE_KEY, "index"] });
    },
  });
}

export function useFiscalYears(enabled = true) {
  const isLoggedIn = !!useAppStore((state) => state.adminToken);
  return useQuery({
    queryKey: [...BASE_KEY, "fiscal-years"],
    queryFn: () => journalService.getFiscalYears(),
    enabled: isLoggedIn && enabled,
    staleTime: 30_000,
  });
}

export function useFiscalYearPreview(year: number | null, enabled = true) {
  const isLoggedIn = !!useAppStore((state) => state.adminToken);
  return useQuery({
    queryKey: [...BASE_KEY, "fiscal-years", "preview", year],
    queryFn: () => journalService.previewFiscalYear(year!),
    enabled: isLoggedIn && enabled && year !== null,
    staleTime: 0,
  });
}

function invalidateFiscalYearQueries(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: [...BASE_KEY, "fiscal-years"] });
  qc.invalidateQueries({ queryKey: BASE_KEY });
  qc.invalidateQueries({ queryKey: [...BASE_KEY, "statement"] });
}

export function useCloseFiscalYear() {
  const qc = useQueryClient();
  const canManageSettings = useHasPermission("settings.manage");
  const isOwner = useAppStore(
    (state) => state.adminUser?.role?.is_owner === true,
  );
  const branchSession = useAppStore((state) => state.branchSession);
  const hasAllBranches =
    !!branchSession?.all_branches || !!branchSession?.is_system_admin;
  return useMutation({
    mutationFn: (year: number) => {
      if (!canManageSettings || (!isOwner && !hasAllBranches)) {
        throw new Error(
          "إقفال السنة يحتاج صلاحية الإعدادات والوصول إلى كل الفروع.",
        );
      }
      return journalService.closeFiscalYear(year);
    },
    onSuccess: () => invalidateFiscalYearQueries(qc),
  });
}

export function useReopenFiscalYear() {
  const qc = useQueryClient();
  const canManageSettings = useHasPermission("settings.manage");
  const isOwner = useAppStore(
    (state) => state.adminUser?.role?.is_owner === true,
  );
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: ReopenFiscalYearPayload;
    }) => {
      if (!isOwner || !canManageSettings) {
        throw new Error(
          "إعادة فتح السنة المالية متاحة لمالك الحساب مع صلاحية الإعدادات فقط.",
        );
      }
      return journalService.reopenFiscalYear(id, payload);
    },
    onSuccess: () => invalidateFiscalYearQueries(qc),
  });
}

export function useAutomaticJournalStatus() {
  const isLoggedIn = !!useAppStore((s) => s.adminToken);
  const canView = useHasPermission("journal.view");
  return useQuery({
    queryKey: [...BASE_KEY, "automatic-status"],
    queryFn: () => journalService.getAutomaticStatus(),
    enabled: isLoggedIn && canView,
    staleTime: 30_000,
  });
}

export function useStartAutomaticJournal() {
  const qc = useQueryClient();
  const isOwner = useAppStore((s) => s.adminUser?.role?.is_owner === true);
  const canManageSettings = useHasPermission("settings.manage");
  return useMutation({
    mutationFn: () => {
      if (!isOwner || !canManageSettings)
        throw new Error("بدء القيود التلقائية متاح لمالك الحساب فقط.");
      return journalService.startAutomatic();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BASE_KEY });
      qc.invalidateQueries({ queryKey: ["admin", "treasury"] });
    },
  });
}

// ─── Journal index ────────────────────────────────────────────────────────────

export function useJournalIndex(params: JournalIndexParams = {}) {
  const branchId = useBranchContext();
  const isLoggedIn = !!useAppStore((s) => s.adminToken);

  return useQuery({
    queryKey: [...BASE_KEY, "index", branchId, params],
    queryFn: () => journalService.getIndex({ ...params, branch_id: branchId }),
    enabled: isLoggedIn,
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });
}

// ─── Accounts list ────────────────────────────────────────────────────────────

export function useAccounts(enabled = true) {
  const isLoggedIn = !!useAppStore((state) => state.adminToken);
  return useQuery({
    queryKey: [...BASE_KEY, "accounts"],
    queryFn: () => journalService.getAccounts(),
    enabled: isLoggedIn && enabled,
    staleTime: 1000 * 60 * 5,
  });
}

// ─── Ledger statement ─────────────────────────────────────────────────────────

export function useLedgerStatement(params: LedgerStatementParams) {
  const branchId = useBranchContext();
  const isLoggedIn = !!useAppStore((s) => s.adminToken);

  return useQuery({
    queryKey: [...BASE_KEY, "ledger", params.account_id, branchId, params],
    queryFn: () =>
      journalService.getLedgerStatement({ ...params, branch_id: branchId }),
    enabled: isLoggedIn && params.account_id > 0,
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

// ─── Update account ───────────────────────────────────────────────────────────

export function useUpdateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateAccountPayload;
    }) => journalService.updateAccount(id, payload),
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
