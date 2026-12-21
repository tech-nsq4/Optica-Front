import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  customersService,
  type CustomersParams,
  type CreateCustomerPayload,
} from "@/admin/services/customers.service";
import { useBranchContext } from "./useBranchContext";

const KEY = ["admin", "customers"] as const;

export function useCustomers(params?: CustomersParams) {
  const branchId = useBranchContext();
  
  return useQuery({
    queryKey: [...KEY, branchId, params],
    queryFn: () => customersService.list({ ...params, branch_id: branchId ?? undefined }),
    enabled: !!branchId,
    staleTime: 1000 * 60,
  });
}

export function useCustomer(id: number) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn:  () => customersService.get(id),
    enabled:  !!id,
    staleTime: 1000 * 60,
  });
}

export function useLookupCustomer(phone: string) {
  return useQuery({
    queryKey: [...KEY, "lookup", phone],
    queryFn:  () => customersService.lookup(phone),
    enabled:  phone.length >= 9,
    staleTime: 0,
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCustomerPayload) => customersService.create(payload),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CreateCustomerPayload> }) =>
      customersService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useArchiveCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => customersService.archive(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
