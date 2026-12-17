import {
  LayoutDashboard,
  Monitor,
  Eye,
  FlaskConical,
  CalendarDays,
  Users,
  Package,
  ArrowDownToLine,
  Truck,
  ArrowLeftRight,
  ReceiptText,
  Shield,
  LayoutGrid,
  BarChart2,
  TrendingUp,
  UserCog,
  KeyRound,
  Settings,
  ClipboardList,
  Wallet,
  BookOpen,
  type LucideIcon,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AdminSidebarItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: number;
  permission?: string; // Required permission to see this item
}

export interface AdminSidebarGroup {
  title: string;
  items: AdminSidebarItem[];
}

// ─── Data ─────────────────────────────────────────────────────────────────────

export const adminSidebarGroups: AdminSidebarGroup[] = [
  {
    title: "التشغيل",
    items: [
      {
        label: "نظرة عامة",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
        permission: "dashboard.view",
      },
      {
        label: "نقطة البيع",
        path: "/admin/pos",
        icon: Monitor,
        permission: "sales.create",
      },
      {
        label: "جهاز اختبار النظارة",
        path: "/admin/follow-ups",
        icon: ClipboardList,
        permission: "prescriptions.view",
      },
      {
        label: "طلبات النظارات",
        path: "/admin/orders",
        icon: FlaskConical,
        permission: "orders.view",
      },
      {
        label: "مواعيد الفحص",
        path: "/admin/appointments",
        icon: CalendarDays,
        permission: "appointments.view",
      },
    ],
  },
  {
    title: "العيادة",
    items: [
      {
        label: "العملاء",
        path: "/admin/customers",
        icon: Users,
        permission: "customers.view",
      },
      {
        label: "فحص النظر",
        path: "/admin/eye-exams",
        icon: Eye,
        permission: "prescriptions.view",
      },
    ],
  },
  {
    title: "المخزون",
    items: [
      {
        label: "الأصناف والأرصدة",
        path: "/admin/inventory",
        icon: Package,
        permission: "inventory.view",
      },
      {
        label: "فواتير الشراء",
        path: "/admin/purchases",
        icon: ArrowDownToLine,
        permission: "inventory.receive",
      },
      {
        label: "الموردون",
        path: "/admin/suppliers",
        icon: Truck,
        permission: "inventory.receive",
      },
      {
        label: "التحويلات",
        path: "/admin/transfers",
        icon: ArrowLeftRight,
        permission: "transfers.create",
      },
    ],
  },
  {
    title: "المالية",
    items: [
      {
        label: "الفواتير والمرتجعات",
        path: "/admin/invoices",
        icon: ReceiptText,
        permission: "invoices.view",
      },
      {
        label: "التأمين",
        path: "/admin/insurance",
        icon: Shield,
        permission: "insurance.view",
      },
      {
        label: "المصاريف",
        path: "/admin/expenses",
        icon: TrendingUp,
        permission: "expenses.view",
      },
      {
        label: "الخزينة",
        path: "/admin/treasury",
        icon: Wallet,
        permission: "treasury.view",
      },
      {
        label: "دفتر اليومية",
        path: "/admin/journal",
        icon: BookOpen,
        permission: "journal.view",
      },
      {
        label: "زاتكا",
        path: "/admin/zatca",
        icon: LayoutGrid,
        permission: "zatca.view",
      },
      {
        label: "التقارير",
        path: "/admin/reports",
        icon: BarChart2,
        permission: "reports.sales",
      },
    ],
  },
  {
    title: "الإدارة",
    items: [
      {
        label: "الموظفون",
        path: "/admin/employees",
        icon: UserCog,
        permission: "team.manage",
      },
      {
        label: "الأدوار والصلاحيات",
        path: "/admin/roles",
        icon: KeyRound,
        permission: "roles.manage",
      },
      {
        label: "إعدادات المحل",
        path: "/admin/settings",
        icon: Settings,
        permission: "settings.manage",
      },
    ],
  },
];
