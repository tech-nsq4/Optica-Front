import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { payrollService, type AdvanceListParams, type CreateAdvancePayload, type CreatePayrollPayload, type PayPayrollPayload, type PayrollListParams, type PayrollPreviewParams, type PayrollReasonPayload, type VoidAdvancePayload } from "@/admin/services/payroll.service";
import { usePermissions } from "@/admin/hooks/usePermissions";

const PAYROLL_KEY = ["admin", "payroll"] as const;
const ADVANCES_KEY = [...PAYROLL_KEY, "advances"] as const;

function hasPayrollAccess(permissions: string[]) {
  return permissions.includes("*") || (permissions.includes("purchases.pay") && permissions.includes("reports.profit"));
}

function requirePayrollAccess(permissions: string[]) {
  if (!hasPayrollAccess(permissions)) throw new Error("تحتاج إلى صلاحيتي دفع المشتريات وعرض الأرباح.");
}

export function usePayrollList(params: PayrollListParams) {
  const permissions = usePermissions();
  return useQuery({
    queryKey: [...PAYROLL_KEY, "list", params],
    queryFn: () => payrollService.list(params),
    enabled: params.branch_id !== undefined && hasPayrollAccess(permissions),
  });
}

export function usePayrollPreview(params: PayrollPreviewParams | undefined) {
  const permissions = usePermissions();
  return useQuery({
    queryKey: [...PAYROLL_KEY, "preview", params],
    queryFn: () => payrollService.preview(params!),
    enabled: !!params && hasPayrollAccess(permissions),
  });
}

export function usePayrollAdvances(params: AdvanceListParams) {
  const permissions = usePermissions();
  return useQuery({
    queryKey: [...ADVANCES_KEY, params],
    queryFn: () => payrollService.advances(params),
    enabled: params.branch_id !== undefined && hasPayrollAccess(permissions),
  });
}

export function useCreatePayroll() {
  const qc = useQueryClient();
  const permissions = usePermissions();
  return useMutation({ mutationFn: (payload: CreatePayrollPayload) => { requirePayrollAccess(permissions); return payrollService.create(payload); }, onSuccess: () => qc.invalidateQueries({ queryKey: PAYROLL_KEY }) });
}

export function usePayPayroll() {
  const qc = useQueryClient();
  const permissions = usePermissions();
  return useMutation({ mutationFn: ({ id, payload }: { id: number; payload: PayPayrollPayload }) => { requirePayrollAccess(permissions); return payrollService.pay(id, payload); }, onSuccess: () => qc.invalidateQueries({ queryKey: PAYROLL_KEY }) });
}

export function useCancelPayroll() {
  const qc = useQueryClient();
  const permissions = usePermissions();
  return useMutation({ mutationFn: ({ id, payload }: { id: number; payload: PayrollReasonPayload }) => { requirePayrollAccess(permissions); return payrollService.cancel(id, payload); }, onSuccess: () => qc.invalidateQueries({ queryKey: PAYROLL_KEY }) });
}

export function useCreateAdvance() {
  const qc = useQueryClient();
  const permissions = usePermissions();
  return useMutation({ mutationFn: (payload: CreateAdvancePayload) => { requirePayrollAccess(permissions); return payrollService.createAdvance(payload); }, onSuccess: () => qc.invalidateQueries({ queryKey: PAYROLL_KEY }) });
}

export function useVoidAdvance() {
  const qc = useQueryClient();
  const permissions = usePermissions();
  return useMutation({ mutationFn: ({ id, payload }: { id: number; payload: VoidAdvancePayload }) => { requirePayrollAccess(permissions); return payrollService.voidAdvance(id, payload); }, onSuccess: () => qc.invalidateQueries({ queryKey: PAYROLL_KEY }) });
}
