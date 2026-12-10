import type { Customer } from "../customersData";

export const formatDate = (dateStr: string | null | undefined): string | undefined => {
  if (!dateStr) return undefined;
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return undefined;
  }
};

export const calculateLateDays = (
  nextExamAt: string | null | undefined
): number | undefined => {
  if (!nextExamAt) return undefined;
  try {
    const nextDate = new Date(nextExamAt);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    nextDate.setHours(0, 0, 0, 0);

    const diffDays = Math.floor(
      (today.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    return diffDays > 0 ? diffDays : undefined;
  } catch {
    return undefined;
  }
};

export const transformCustomer = (
  customer: any,
  insurersMap: Record<number, string>
): Customer => {
  return {
    id: String(customer.id),
    name: customer.name,
    initials: customer.name.slice(0, 1),
    phone: customer.phone,
    idNumber: customer.national_id ?? undefined,
    isB2B: customer.is_business,
    branch: customer.last_branch?.name ?? "—",
    createdAt: customer.created_at?.slice(0, 10) ?? "",
    visits: customer.visits_count ?? 0,
    totalPurchases: customer.total_purchases ?? 0,
    lastExamDate: formatDate(customer.last_exam_at),
    nextExamDate: formatDate(customer.next_exam_at),
    nextExamLate: calculateLateDays(customer.next_exam_at),
    contactChannel: "واتساب" as const,
    consentExam: customer.health_data_consent,
    consentMarketing: customer.marketing_consent,
    rx: [],
    insurance: customer.insurance
      ? {
          company:
            insurersMap[customer.insurance.insurer_id] ??
            customer.insurance.insurer_name ??
            "—",
          policyNo: customer.insurance.policy_no,
          memberNo: customer.insurance.member_no,
          tier: customer.insurance.class as never,
          ceiling: customer.insurance.optical_cap,
          usedThisYear: 0,
          expiryDate: customer.insurance.expires_at,
          status:
            customer.insurance.expires_at &&
            new Date(customer.insurance.expires_at) > new Date()
              ? ("ساري" as const)
              : ("منتهية" as const),
        }
      : undefined,
  };
};
