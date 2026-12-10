import { useMemo } from "react";
import { useAppStore } from "@/shared/store/useAppStore";

// ---------------------------------------------------------------------------
// Constants (defined outside the hooks so references stay stable between renders)
// ---------------------------------------------------------------------------

const ALL_PERMISSIONS: string[] = ["*"];
const DASHBOARD_ONLY: string[] = ["dashboard.view"];

// Default permissions per role (fallback when backend doesn't return permissions).
// These match the backend's actual permission keys from /subscriber/roles API
const PERMS = {
  optometrist: [
    "dashboard.view",
    "orders.view",
    "appointments.view",
    "customers.view",
    "prescriptions.view",
  ],

  cashier: [
    "sales.create",
    "orders.view",
    "appointments.view",
    "customers.view",
    "prescriptions.view",
    "inventory.view",
    "invoices.view",
  ],

  accountant: [
    "dashboard.view",
    "invoices.view",
    "insurance.view",
    "zatca.view",
    "reports.sales",
    "reports.profit",
    "inventory.view",
  ],

  inventory: ["inventory.view", "transfers.create"],

  manager: [
    "dashboard.view",
    "sales.create",
    "orders.view",
    "appointments.view",
    "customers.view",
    "prescriptions.view",
    "inventory.view",
    "transfers.create",
    "invoices.view",
    "insurance.view",
    "zatca.view",
    "reports.sales",
    "team.manage",
  ],
} satisfies Record<string, string[]>;

type RoleId = keyof typeof PERMS;

// English keys + Arabic names -> role id
const ROLE_ALIASES: [string, RoleId][] = [
  ["optometrist", "optometrist"],
  ["أخصائي بصريات", "optometrist"],

  ["cashier", "cashier"],
  ["كاشير", "cashier"],

  ["accountant", "accountant"],
  ["محاسب", "accountant"],

  ["inventory", "inventory"],
  ["مسؤول مخزون", "inventory"],

  ["manager", "manager"],
  ["مدير فرع", "manager"],
];

// Map avoids prototype-key lookups like "constructor" / "toString"
const ROLE_PERMISSIONS = new Map<string, string[]>(
  ROLE_ALIASES.map(([name, id]) => [name.toLowerCase(), PERMS[id]])
);

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/**
 * Hook to get current user's permissions.
 *
 * NOTE: This is for UI purposes only (hiding/showing menu items, pages, etc).
 * The backend must still validate permissions on every request.
 */
export function usePermissions(): string[] {
  const adminUser = useAppStore((s) => s.adminUser);

  return useMemo(() => {
    if (!adminUser) return DASHBOARD_ONLY;

    // 1. Backend is the source of truth (even if it's an empty array).
    //    This also covers the wildcard "*" case.
    if (Array.isArray(adminUser.permissions)) {
      return adminUser.permissions;
    }

    // 2. Owner: rely on the backend flag only, never on the role name.
    if (adminUser.role?.is_owner) {
      return ALL_PERMISSIONS;
    }

    // 3. Permissions attached to the role by the backend.
    if (adminUser.role?.permissions?.length) {
      return adminUser.role.permissions;
    }

    // 4. Fallback by role key, then by role name.
    const key = adminUser.role?.key?.trim().toLowerCase();
    const name = adminUser.role?.name?.trim().toLowerCase();

    const fallback =
      (key ? ROLE_PERMISSIONS.get(key) : undefined) ??
      (name ? ROLE_PERMISSIONS.get(name) : undefined);

    // 5. Last resort: dashboard only.
    return fallback ?? DASHBOARD_ONLY;
  }, [adminUser]);
}

/**
 * Check if user has a specific permission
 */
export function useHasPermission(permission: string | undefined): boolean {
  const permissions = usePermissions();

  // If no permission required, allow access
  if (!permission) return true;

  return permissions.includes("*") || permissions.includes(permission);
}

/**
 * Check if user has any of the given permissions
 */
export function useHasAnyPermission(
  requiredPermissions: (string | undefined)[]
): boolean {
  const permissions = usePermissions();

  if (permissions.includes("*")) return true;

  // Filter out undefined permissions
  const valid = requiredPermissions.filter((p): p is string => !!p);

  // If no valid permissions required, allow access
  if (valid.length === 0) return true;

  return valid.some((p) => permissions.includes(p));
}