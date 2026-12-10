import { Navigate, Outlet } from "react-router-dom";
import { useAppStore } from "@/shared/store/useAppStore";
import { useHasPermission } from "@/admin/hooks/usePermissions";

interface Props {
  permission?: string;
  children: React.ReactNode;
}

/**
 * Protected route that checks if user has required permission
 * Redirects to dashboard if permission is missing
 */
export function ProtectedRoute({ permission, children }: Props) {
  const hasPermission = useHasPermission(permission);

  if (!hasPermission) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <>{children}</>;
}

/**
 * Admin protected route that checks if user is logged in
 * Redirects to login if not authenticated
 */
export function AdminProtectedRoute() {
  const adminToken = useAppStore((s) => s.adminToken);

  if (!adminToken) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

