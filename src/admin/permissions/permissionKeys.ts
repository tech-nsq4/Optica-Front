
export const WILDCARD = "*";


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
  // Purchases permissions (independent, no mapping needed)
  // Backend uses: purchases.view, purchases.manage, purchases.pay
  // These are canonical keys used directly as received from Backend
};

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
  // Purchases permissions don't have legacy mappings
  // They are used directly: purchases.view, purchases.manage, purchases.pay
};


export function expandPermissions(perms: readonly string[]): string[] {
  if (perms.includes(WILDCARD)) return [WILDCARD];

  const out = new Set<string>(perms);
  
  for (const p of perms) {
    const canonical = LEGACY_TO_CANONICAL[p];
    if (canonical) out.add(canonical);
    
    const legacy = CANONICAL_TO_LEGACY[p];
    if (legacy) legacy.forEach(l => out.add(l));
  }
  
  return [...out];
}
