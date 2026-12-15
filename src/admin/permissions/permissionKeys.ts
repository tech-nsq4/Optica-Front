/**
 * مفاتيح الصلاحيات الموحّدة
 * هذا الملف يربط بين المفاتيح القديمة والجديدة
 */

/** مفتاح الصلاحيات الكاملة (للمالك) */
export const WILDCARD = "*";

/**
 * ربط المفاتيح القديمة (usePermissions) بالمفاتيح الموحّدة (rolesData).
 * الآن يعمل في الاتجاهين: القديم → الجديد، والجديد → القديم
 */
export const LEGACY_TO_CANONICAL: Record<string, string> = {
  "sales.create": "pos.sell",
  "invoices.view": "finance.invoices",
  "inventory.receive": "inventory.purchases",
  "suppliers.view": "inventory.purchases",
  "transfers.create": "inventory.transfers",
  "team.manage": "admin.employees",
  "reports.sales": "finance.reports",
  "reports.profit": "finance.reports",
  "insurance.view": "finance.insurance",
  "zatca.view": "finance.zatca",
  "prescriptions.view": "exams.view",
};

// الاتجاه العكسي: الجديد → القديم
export const CANONICAL_TO_LEGACY: Record<string, string[]> = {
  "pos.sell": ["sales.create"],
  "finance.invoices": ["invoices.view"],
  "inventory.purchases": ["inventory.receive", "suppliers.view"],
  "inventory.transfers": ["transfers.create"],
  "admin.employees": ["team.manage"],
  "finance.reports": ["reports.sales", "reports.profit"],
  "finance.insurance": ["insurance.view"],
  "finance.zatca": ["zatca.view"],
  "exams.view": ["prescriptions.view"],
};

/**
 * بترجّع المفاتيح الأصلية + المقابلة لها (في الاتجاهين)، فأي فحص بأي من الاسمين ينجح.
 */
export function expandPermissions(perms: readonly string[]): string[] {
  if (perms.includes(WILDCARD)) return [WILDCARD];

  const out = new Set<string>(perms);
  
  for (const p of perms) {
    // إضافة المفتاح الجديد إذا كان المفتاح القديم موجود
    const canonical = LEGACY_TO_CANONICAL[p];
    if (canonical) out.add(canonical);
    
    // إضافة المفاتيح القديمة إذا كان المفتاح الجديد موجود
    const legacy = CANONICAL_TO_LEGACY[p];
    if (legacy) legacy.forEach(l => out.add(l));
  }
  
  return [...out];
}
