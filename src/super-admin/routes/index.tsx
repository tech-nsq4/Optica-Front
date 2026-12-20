import { lazy, Suspense } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { DashboardLayout } from "@/super-admin/layouts/DashboardLayout";
import { ProtectedRoute } from "@/super-admin/components/ProtectedRoute";

// ─── Lazy Pages ───────────────────────────────────────────────────────────────

const HomePage = lazy(() =>
  import("@/super-admin/pages/home/HomePage").then((m) => ({ default: m.HomePage }))
);
const AddStorePage = lazy(() =>
  import("@/super-admin/pages/add-store/AddStorePage").then((m) => ({ default: m.AddStorePage }))
);
const StoresPage = lazy(() =>
  import("@/super-admin/pages/stores/StoresPage").then((m) => ({ default: m.StoresPage }))
);
const StoreDetailPage = lazy(() =>
  import("@/super-admin/pages/store-detail/StoreDetailPage").then((m) => ({ default: m.StoreDetailPage }))
);
const TeamPage = lazy(() =>
  import("@/super-admin/pages/team/TeamPage").then((m) => ({ default: m.TeamPage }))
);
const SupportPage = lazy(() =>
  import("@/super-admin/pages/support/SupportPage").then((m) => ({ default: m.SupportPage }))
);
const SettingsPage = lazy(() =>
  import("@/super-admin/pages/settings/SettingsPage").then((m) => ({ default: m.SettingsPage }))
);
const SystemStatusPage = lazy(() =>
  import("@/super-admin/pages/system-status/SystemStatusPage").then((m) => ({ default: m.SystemStatusPage }))
);
const SubscriptionsPage = lazy(() =>
  import("@/super-admin/pages/subscriptions/SubscriptionsPage").then((m) => ({ default: m.SubscriptionsPage }))
);
const PackagesPage = lazy(() =>
  import("@/super-admin/pages/packages/PackagesPage").then((m) => ({ default: m.PackagesPage }))
);
const LoginPage = lazy(() =>
  import("@/super-admin/pages/login/LoginPage").then((m) => ({ default: m.LoginPage }))
);
const ProfilePage = lazy(() =>
  import("@/super-admin/pages/profile/ProfilePage").then((m) => ({ default: m.ProfilePage }))
);
const NotFoundPage = lazy(() =>
  import("@/super-admin/pages/not-found/NotFoundPage").then((m) => ({ default: m.NotFoundPage }))
);

// ─── Loader ───────────────────────────────────────────────────────────────────

function PageLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center" style={{ background: "#f4f6f9" }}>
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
    </div>
  );
}

function SuspenseWrapper() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  );
}

// ─── Super Admin Route Tree ───────────────────────────────────────────────────

export const superAdminRouteTree = {
  element: <SuspenseWrapper />,
  children: [
    // Public routes
    { path: "/login", element: <LoginPage /> },
    { path: "/",      element: <Navigate to="/login" replace /> },

    // Protected routes
    {
      element: <ProtectedRoute />,
      children: [
        {
          element: <DashboardLayout />,
          children: [
            { path: "/dashboard",     element: <HomePage /> },
            { path: "/add-store",     element: <AddStorePage /> },
            { path: "/stores",        element: <StoresPage /> },
            { path: "/stores/:id",    element: <StoreDetailPage /> },
            { path: "/team",          element: <TeamPage /> },
            { path: "/support",       element: <SupportPage /> },
            { path: "/settings",      element: <SettingsPage /> },
            { path: "/profile",       element: <ProfilePage /> },
            { path: "/status",        element: <SystemStatusPage /> },
            { path: "/subscriptions", element: <SubscriptionsPage /> },
            { path: "/packages",      element: <PackagesPage /> },
          ],
        },
      ],
    },

    { path: "*", element: <NotFoundPage /> },
  ],
};
