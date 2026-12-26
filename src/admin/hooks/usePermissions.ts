import { useMemo } from "react";
import { useAppStore } from "@/shared/store/useAppStore";
import { WILDCARD, expandPermissions } from "@/admin/permissions/permissionKeys";

export function usePermissions(): string[] {
  const adminUser = useAppStore((s) => s.adminUser);

  return useMemo(() => {
    if (!adminUser) return [];

    if (Array.isArray(adminUser.permissions)) {
      return expandPermissions(adminUser.permissions);
    }

    if (Array.isArray(adminUser.role?.permissions)) {
      return expandPermissions(adminUser.role.permissions);
    }

    return [];
  }, [adminUser]);
}

export function useHasPermission(permission: string | undefined): boolean {
  const permissions = usePermissions();
  if (!permission) return false;
  return permissions.includes(WILDCARD) || permissions.includes(permission);
}

export function useHasAnyPermission(
  requiredPermissions: (string | undefined)[]
): boolean {
  const permissions = usePermissions();
  const valid = requiredPermissions.filter((p): p is string => !!p);
  if (valid.length === 0) return false;
  if (permissions.includes(WILDCARD)) return true;
  return valid.some((p) => permissions.includes(p));
}
