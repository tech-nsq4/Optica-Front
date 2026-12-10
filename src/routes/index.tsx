import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { superAdminRouteTree } from "@/super-admin/routes";
import { adminRouteTree }      from "@/admin/routes";

// ─── Root Router ──────────────────────────────────────────────────────────────
// Super Admin  → /login  /dashboard  /stores  …
// Admin        → /admin/dashboard  /admin/customers  …

const router = createBrowserRouter([
  superAdminRouteTree,
  adminRouteTree,
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
