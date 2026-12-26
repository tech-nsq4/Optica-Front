import type { Claim as APIClaim } from "@/admin/services/insurance.types";
import type { Claim, ClaimStatus } from "../types/claim.types";
import { BUSINESS_TIMEZONE } from "@/shared/utils/date";

const STATUS_MAP: Record<string, ClaimStatus> = {
  draft: "مسودة",
  submitted: "مُرسَلة",
  approved: "موافق عليها",
  partially_approved: "موافق عليها",
  rejected: "مرفوضة",
  paid: "مدفوعة",
};

function mapStatus(apiStatus: string): ClaimStatus {
  return STATUS_MAP[apiStatus] ?? "مسودة";
}

function mapType(apiType: string): Claim["type"] {
  return apiType === "eligibility" ? "موافقة مسبقة" : "مطالبة";
}

function formatRelativeTime(dateStr?: string | null): string {
  if (!dateStr) return "—";

  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "—";

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "الآن";
  if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
  if (diffHours < 24) return `منذ ${diffHours} ساعة`;
  if (diffDays === 1) return "أمس";
  if (diffDays < 7) return `منذ ${diffDays} أيام`;

  return `${date.getDate()} ${date.toLocaleString("ar-SA", { month: "long", timeZone: BUSINESS_TIMEZONE })}`;
}

export function transformClaim(apiClaim: APIClaim): Claim {
  return {
    id: apiClaim.number,
    apiId: apiClaim.id,
    apiStatus: apiClaim.status,
    isPartial: apiClaim.status === "partially_approved",
    invoice: apiClaim.invoice?.number ?? "—",
    customer: apiClaim.customer?.name ?? "—",
    company: apiClaim.insurer?.name || "—",
    type: mapType(apiClaim.type),
    amount: apiClaim.amount,
    approvedAmount: apiClaim.approved_amount ?? null,
    status: mapStatus(apiClaim.status),
    rejectionReason: apiClaim.rejection_reason ?? undefined,
    reference: apiClaim.gateway_ref ?? undefined,
    updatedAt: formatRelativeTime(apiClaim.updated_at),
  };
}