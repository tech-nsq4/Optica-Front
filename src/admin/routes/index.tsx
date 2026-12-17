import { lazy, Suspense } from "react";
import { Outlet, Navigate } from "react-router-dom";
import { AdminLayout } from "@/admin/layouts/AdminLayout";
import { AdminProtectedRoute } from "@/admin/components/ProtectedRoute";

// ─── Admin Login Page ─────────────────────────────────────────────────────────
const AdminLoginPage = lazy(() =>
  import("@/admin/pages/login/AdminLoginPage").then((m) => ({
    default: m.AdminLoginPage,
  }))
);

const SignupPage = lazy(() =>
  import("@/admin/pages/signup/SignupPage").then((m) => ({
    default: m.SignupPage,
  }))
);

// ─── Lazy Pages ───────────────────────────────────────────────────────────────

const AdminDashboardPage = lazy(() =>
  import("@/admin/pages/dashboard/AdminDashboardPage").then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const POSPage = lazy(() =>
  import("@/admin/pages/pos/POSPage").then((m) => ({
    default: m.POSPage,
  }))
);
const SettingsPage = lazy(() =>
  import("@/admin/pages/settings/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  }))
);
const EmployeesPage = lazy(() =>
  import("@/admin/pages/employees/EmployeesPage").then((m) => ({
    default: m.EmployeesPage,
  }))
);
const AddEmployeePage = lazy(() =>
  import("@/admin/pages/employees/AddEmployeePage").then((m) => ({
    default: m.AddEmployeePage,
  }))
);
const OrdersPage = lazy(() =>
  import("@/admin/pages/orders/OrdersPage").then((m) => ({
    default: m.OrdersPage,
  }))
);
const OrderDetailPage = lazy(() =>
  import("@/admin/pages/orders/OrderDetailPage").then((m) => ({
    default: m.OrderDetailPage,
  }))
);
const AppointmentsPage = lazy(() =>
  import("@/admin/pages/appointments/AppointmentsPage").then((m) => ({
    default: m.AppointmentsPage,
  }))
);
const CustomersPage = lazy(() =>
  import("@/admin/pages/customers/CustomersPage").then((m) => ({
    default: m.CustomersPage,
  }))
);
const CustomerNewPage = lazy(() =>
  import("@/admin/pages/customers/CustomerNewPage").then((m) => ({
    default: m.CustomerNewPage,
  }))
);
const CustomerEditPage = lazy(() =>
  import("@/admin/pages/customers/CustomerEditPage").then((m) => ({
    default: m.CustomerEditPage,
  }))
);
const CustomerDetailPage = lazy(() =>
  import("@/admin/pages/customers/CustomerDetailPage").then((m) => ({
    default: m.CustomerDetailPage,
  }))
);
const EyeExamsPage = lazy(() =>
  import("@/admin/pages/eye-exams/EyeExamsPage").then((m) => ({
    default: m.EyeExamsPage,
  }))
);
const EyeExamNewPage = lazy(() =>
  import("@/admin/pages/eye-exams/EyeExamNewPage").then((m) => ({
    default: m.EyeExamNewPage,
  }))
);
const EyeExamDetailPage = lazy(() =>
  import("@/admin/pages/eye-exams/EyeExamDetailPage").then((m) => ({
    default: m.EyeExamDetailPage,
  }))
);
const EyeExamEditPage = lazy(() =>
  import("@/admin/pages/eye-exams/EyeExamEditPage").then((m) => ({
    default: m.EyeExamEditPage,
  }))
);
const FollowUpsPage = lazy(() =>
  import("@/admin/pages/follow-ups/FollowUpsPage").then((m) => ({
    default: m.FollowUpsPage,
  }))
);
const RolesPage = lazy(() =>
  import("@/admin/pages/roles/RolesPage").then((m) => ({
    default: m.RolesPage,
  }))
);

const InsurancePage = lazy(() =>
  import("@/admin/pages/insurance/InsurancePage").then((m) => ({
    default: m.InsurancePage,
  }))
);

const InventoryPage = lazy(() =>
  import("@/admin/pages/inventory/InventoryPage").then((m) => ({
    default: m.InventoryPage,
  }))
);

const ProductNewPage = lazy(() =>
  import("@/admin/pages/inventory/ProductNewPage").then((m) => ({
    default: m.ProductNewPage,
  }))
);

const ProductEditPage = lazy(() =>
  import("@/admin/pages/inventory/ProductEditPage").then((m) => ({
    default: m.ProductEditPage,
  }))
);;

const ComingSoonPage = lazy(() =>
  import("@/admin/pages/coming-soon/ComingSoonPage").then((m) => ({
    default: m.ComingSoonPage,
  }))
);

const PurchasesPage = lazy(() =>
  import("@/admin/pages/purchases/PurchasesPage").then((m) => ({
    default: m.PurchasesPage,
  }))
);

const PurchaseNewPage = lazy(() =>
  import("@/admin/pages/purchases/PurchaseNewPage").then((m) => ({
    default: m.PurchaseNewPage,
  }))
);

const PurchaseDetailPage = lazy(() =>
  import("@/admin/pages/purchases/PurchaseDetailPage").then((m) => ({
    default: m.PurchaseDetailPage,
  }))
);

const PurchaseEditPage = lazy(() =>
  import("@/admin/pages/purchases/PurchaseEditPage").then((m) => ({
    default: m.PurchaseEditPage,
  }))
);

const ExpensesPage = lazy(() =>
  import("@/admin/pages/expenses/ExpensesPage").then((m) => ({
    default: m.ExpensesPage,
  }))
);

const ExpenseNewPage = lazy(() =>
  import("@/admin/pages/expenses/ExpenseNewPage").then((m) => ({
    default: m.ExpenseNewPage,
  }))
);

const ExpenseDetailPage = lazy(() =>
  import("@/admin/pages/expenses/ExpenseDetailPage").then((m) => ({
    default: m.ExpenseDetailPage,
  }))
);

const ExpenseEditPage = lazy(() =>
  import("@/admin/pages/expenses/ExpenseEditPage").then((m) => ({
    default: m.ExpenseEditPage,
  }))
);

const TreasuryPage = lazy(() =>
  import("@/admin/pages/treasury/TreasuryPage").then((m) => ({
    default: m.TreasuryPage,
  }))
);

const JournalPage = lazy(() =>
  import("@/admin/pages/journal/JournalPage").then((m) => ({
    default: m.JournalPage,
  }))
);

const ProductImportPage = lazy(() =>
  import("@/admin/pages/import/ProductImportPage").then((m) => ({
    default: m.ProductImportPage,
  }))
);

const InvoicesPage = lazy(() =>
  import("@/admin/pages/invoices/InvoicesPage").then((m) => ({
    default: m.InvoicesPage,
  }))
);

const InvoiceDetailPage = lazy(() =>
  import("@/admin/pages/invoices/InvoiceDetailPage").then((m) => ({
    default: m.InvoiceDetailPage,
  }))
);

const InvoiceReturnPage = lazy(() =>
  import("@/admin/pages/invoices/InvoiceReturnPage").then((m) => ({
    default: m.InvoiceReturnPage,
  }))
);

const SuppliersPage = lazy(() =>
  import("@/admin/pages/suppliers/SuppliersPage").then((m) => ({
    default: m.SuppliersPage,
  }))
);

const ReportsPage = lazy(() =>
  import("@/admin/pages/reports/ReportsPage").then((m) => ({
    default: m.ReportsPage,
  }))
);

// ─── Loader ───────────────────────────────────────────────────────────────────

function AdminPageLoader() {
  return (
    <div className="flex h-full w-full items-center justify-center" style={{ background: "#f4f6f9" }}>
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
    </div>
  );
}

function AdminSuspense() {
  return (
    <Suspense fallback={<AdminPageLoader />}>
      <Outlet />
    </Suspense>
  );
}

// ─── Admin Route Tree ─────────────────────────────────────────────────────────

export const adminRouteTree = {
  element: <AdminSuspense />,
  children: [
    { path: "/admin",                  element: <Navigate to="/admin/login" replace /> },
    { path: "/admin/login",            element: <AdminLoginPage /> },
    { path: "/admin/signup",           element: <SignupPage /> },
    {
      element: <AdminProtectedRoute />,
      children: [
        {
          element: <AdminLayout />,
          children: [
            // التشغيل
            { path: "/admin/dashboard",      element: <AdminDashboardPage /> },
            { path: "/admin/pos",            element: <POSPage /> },
            { path: "/admin/orders",         element: <OrdersPage /> },
            { path: "/admin/orders/:id",     element: <OrderDetailPage /> },
            { path: "/admin/appointments",   element: <AppointmentsPage /> },

            // العيادة
            { path: "/admin/customers",      element: <CustomersPage /> },
            { path: "/admin/customers/new",   element: <CustomerNewPage /> },
            { path: "/admin/customers/:id",   element: <CustomerDetailPage /> },
            { path: "/admin/customers/:id/edit", element: <CustomerEditPage /> },
            { path: "/admin/eye-exams",      element: <EyeExamsPage /> },
            { path: "/admin/eye-exams/new",  element: <EyeExamNewPage /> },
            { path: "/admin/eye-exams/:id",  element: <EyeExamDetailPage /> },
            { path: "/admin/eye-exams/:id/edit", element: <EyeExamEditPage /> },
            { path: "/admin/follow-ups",     element: <FollowUpsPage /> },

            // المخزون
            { path: "/admin/inventory",          element: <InventoryPage /> },
            { path: "/admin/inventory/new",      element: <ProductNewPage /> },
            { path: "/admin/inventory/:id/edit", element: <ProductEditPage /> },
            { path: "/admin/inventory/import",   element: <ProductImportPage /> },
            { path: "/admin/purchases",          element: <PurchasesPage /> },
            { path: "/admin/purchases/new",      element: <PurchaseNewPage /> },
            { path: "/admin/purchases/:id/edit", element: <PurchaseEditPage /> },
            { path: "/admin/purchases/:id",      element: <PurchaseDetailPage /> },
            { path: "/admin/suppliers",          element: <SuppliersPage /> },
            { path: "/admin/expenses",           element: <ExpensesPage /> },
            { path: "/admin/expenses/new",       element: <ExpenseNewPage /> },
            { path: "/admin/expenses/:id",       element: <ExpenseDetailPage /> },
            { path: "/admin/expenses/:id/edit",  element: <ExpenseEditPage /> },
            { path: "/admin/treasury",           element: <TreasuryPage /> },
            { path: "/admin/journal",            element: <JournalPage /> },
            { path: "/admin/transfers",          element: <ComingSoonPage /> },

            // المالية
            { path: "/admin/invoices",           element: <InvoicesPage /> },
            { path: "/admin/invoices/:id",        element: <InvoiceDetailPage /> },
            { path: "/admin/invoices/:id/return", element: <InvoiceReturnPage /> },
            { path: "/admin/insurance",      element: <InsurancePage /> },
            { path: "/admin/zatca",          element: <ComingSoonPage /> },
            { path: "/admin/reports",        element: <ReportsPage /> },

            // الإدارة
            { path: "/admin/employees",      element: <EmployeesPage /> },
            { path: "/admin/employees/add",  element: <AddEmployeePage /> },
            { path: "/admin/roles",          element: <RolesPage /> },
            { path: "/admin/settings",       element: <SettingsPage /> },
          ],
        },
      ],
    },
  ],
};
