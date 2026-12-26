import { Navigate, Outlet } from "react-router-dom";
import { useAppStore } from "@/shared/store/useAppStore";
import { usePermissions } from "@/admin/hooks/usePermissions";

interface Props {
  permission?: string;
  children?: React.ReactNode;
}

/**
 * يحمي route بصلاحية معينة — يوجّه للداشبورد لو ما عنده الصلاحية
 */
export function ProtectedRoute({ permission, children }: Props) {
  const permissions  = usePermissions();
  const hasWildcard  = permissions.includes("*");
  const hasPermission = !permission || hasWildcard || permissions.includes(permission);

  if (!hasPermission) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

/**
 * يحمي كل الـ routes المحتاجة login
 */
export function AdminProtectedRoute() {
  const adminToken = useAppStore((s) => s.adminToken);

  if (!adminToken) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

