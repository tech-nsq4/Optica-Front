import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  settingsService,
  type UpdateEntityPayload,
} from "@/admin/services/settings.service";
import { api } from "@/shared/services/api";
import { useAppStore } from "@/shared/store/useAppStore";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SubscriptionPlan {
  id: number;
  name: string;
  name_ar: string;
  slug: string;
  price: number;
  branch_limit: number;
  user_limit: number;
  sms_quota: number;
}

export interface SubscriptionData {
  id: number;
  status: string;
  billing_period: string;
  monthly_amount: number;
  branch_count: number;
  discount_pct: number;
  starts_at: string;
  renews_at: string | null;
  trial_ends_at: string | null;
  cancel_requested_at: string | null;
  cancels_at: string | null;
  payment_method_label: string | null;
  plan: SubscriptionPlan;
}

export interface SubInvoice {
  id: string;
  amount: number;
  status: string;
  created_at: string;
}

export interface PlanResponse {
  message: string;
  data: {
    subscription: SubscriptionData;
    invoices: SubInvoice[];
  };
}

// ─── Queries ──────────────────────────────────────────────────────────────────

export function useEntity() {
  const { adminUser } = useAppStore();
  const subscriberId = adminUser?.subscriber?.id;
  return useQuery({
    queryKey: ["admin", "settings", "entity", subscriberId],
    queryFn: () => settingsService.getEntity(subscriberId!),
    enabled: !!subscriberId,
    staleTime: 1000 * 60 * 5,
  });
}

export function usePlan() {
  return useQuery({
    queryKey: ["admin", "settings", "plan"],
    queryFn: () => api.get<PlanResponse>("subscriber/settings/plan"),
    staleTime: 1000 * 60 * 5,
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useUpdateEntity() {
  const qc = useQueryClient();
  const { adminUser } = useAppStore();
  const subscriberId = adminUser?.subscriber?.id;
  return useMutation({
    mutationFn: (payload: UpdateEntityPayload) =>
      settingsService.updateEntity(subscriberId!, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "settings", "entity"] });
    },
  });
}
