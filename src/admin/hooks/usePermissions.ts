import { useMemo } from "react";
import { useAppStore } from "@/shared/store/useAppStore";
import { WILDCARD, expandPermissions } from "@/admin/permissions/permissionKeys";

const ALL_ACCESS: string[] = [WILDCARD];

const DEFAULT_PERMISSIONS: string[] = [
  "dashboard.view",
  "sales.create",
  "orders.view",
  "appointments.view",
  "customers.view",
  "prescriptions.view",
  "inventory.view",
  "inventory.receive",
  "transfers.create",
  "invoices.view",
  "insurance.view",
  "zatca.view",
  "reports.sales",
  "reports.profit",
  "team.manage",
  "roles.manage",
  "settings.manage",
  "purchases.view",     // عرض المشتريات
  "purchases.manage",   // إدارة المشتريات
  "purchases.pay",      // إضافة دفعات
  "expenses.view",      // عرض المصاريف
  "expenses.manage",    // إدارة المصاريف
  "treasury.view",      // عرض الخزينة
  "treasury.manage",    // إدارة الخزينة
  "journal.view",       // عرض القيود المحاسبية
  "journal.manage",     // إدارة القيود المحاسبية
  "import.products",    // استيراد المنتجات
];

const PERMS = {
  optometrist: [
    "dashboard.view", "sales.create", "orders.view", "appointments.view",
    "customers.view", "prescriptions.view", "inventory.view",
  ],
  cashier: [
    "dashboard.view", "sales.create", "orders.view", "appointments.view",
    "customers.view", "prescriptions.view", "inventory.view", "invoices.view",
  ],
  accountant: [
    "dashboard.view", "invoices.view", "insurance.view", "zatca.view",
    "reports.sales", "reports.profit", "inventory.view",
    "purchases.view", "purchases.pay",
    "expenses.view", "expenses.manage",
    "treasury.view", "treasury.manage",
    "journal.view", "journal.manage",
  ],
  inventory: [
    "dashboard.view", "inventory.view", "inventory.receive",
    "transfers.create", "suppliers.view",
    "purchases.view", "purchases.manage",
    "import.products",
  ],
  manager: [
    "dashboard.view", "sales.create", "orders.view", "appointments.view",
    "customers.view", "prescriptions.view", "inventory.view",
    "inventory.receive", "transfers.create", "invoices.view",
    "insurance.view", "zatca.view", "reports.sales", "team.manage",
    "purchases.view", "purchases.manage", "purchases.pay",
    "expenses.view", "expenses.manage",
    "treasury.view", "treasury.manage",
    "journal.view", "journal.manage",
    "import.products",
  ],
} satisfies Record<string, string[]>;

type RoleId = keyof typeof PERMS;

const ROLE_ALIASES: [string, RoleId][] = [
  ["optometrist", "optometrist"], ["أخصائي بصريات", "optometrist"],
  ["optician", "optometrist"],
  ["cashier", "cashier"], ["كاشير", "cashier"],
  ["accountant", "accountant"], ["محاسب", "accountant"],
  ["inventory", "inventory"], ["warehouse", "inventory"], ["مسؤول مخزون", "inventory"],
  ["manager", "manager"], ["branch_manager", "manager"], ["مدير فرع", "manager"],
];

const ROLE_PERMISSIONS = new Map<string, string[]>(
  ROLE_ALIASES.map(([name, id]) => [name.toLowerCase(), PERMS[id]])
);


export function usePermissions(): string[] {
  const adminUser = useAppStore((s) => s.adminUser);

  return useMemo(() => {
    if (!adminUser) return expandPermissions(DEFAULT_PERMISSIONS);

    if (adminUser.role?.is_owner) return ALL_ACCESS;

    if (Array.isArray(adminUser.permissions)) {
      if (adminUser.permissions.length === 0) {
        return expandPermissions(DEFAULT_PERMISSIONS);
      }
      return expandPermissions(adminUser.permissions);
    }

    if (Array.isArray(adminUser.role?.permissions)) {
      if (adminUser.role!.permissions.length === 0) {
        return expandPermissions(DEFAULT_PERMISSIONS);
      }
      return expandPermissions(adminUser.role!.permissions);
    }

    const key = adminUser.role?.key?.trim().toLowerCase();
    const name = adminUser.role?.name?.trim().toLowerCase();
    const fallback =
      (key ? ROLE_PERMISSIONS.get(key) : undefined) ??
      (name ? ROLE_PERMISSIONS.get(name) : undefined);

    return fallback ? expandPermissions(fallback) : expandPermissions(DEFAULT_PERMISSIONS);
  }, [adminUser]);
}

export function useHasPermission(permission: string | undefined): boolean {
  const permissions = usePermissions();
  if (!permission) return true;
  return permissions.includes(WILDCARD) || permissions.includes(permission);
}

export function useHasAnyPermission(
  requiredPermissions: (string | undefined)[]
): boolean {
  const permissions = usePermissions();
  if (permissions.includes(WILDCARD)) return true;
  const valid = requiredPermissions.filter((p): p is string => !!p);
  if (valid.length === 0) return true;
  return valid.some((p) => permissions.includes(p));
}