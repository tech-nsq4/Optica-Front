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
  Activity,
  Stethoscope,
  Boxes,
  Landmark,
  SlidersHorizontal,
  Building2,
  FileCheck2,
  Coins,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import type { SidebarTone } from "./sidebarTones";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AdminSidebarItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: number;
  permission?: string; // Required permission to see this item
  permissions?: string[]; // All listed permissions are required
  requiresAllBranches?: boolean;
}

export interface AdminSidebarGroup {
  title: string;
  icon: LucideIcon;
  tone: SidebarTone;
  items: AdminSidebarItem[];
}

// ─── Data ─────────────────────────────────────────────────────────────────────

export const adminSidebarGroups: AdminSidebarGroup[] = [
  {
    title: "التشغيل",
    icon: Activity,
    tone: "indigo",
    items: [
      { label: "نظرة عامة", path: "/dashboard", icon: LayoutDashboard, permission: "dashboard.view" },
      { label: "نقطة البيع", path: "/pos", icon: Monitor, permission: "sales.create" },
      { label: "جهاز اختبار النظارة", path: "/follow-ups", icon: ClipboardList, permission: "followups.view" },
      { label: "طلبات النظارات", path: "/orders", icon: FlaskConical, permission: "orders.view" },
      { label: "مواعيد الفحص", path: "/appointments", icon: CalendarDays, permission: "appointments.view" },
    ],
  },
  {
    title: "العيادة",
    icon: Stethoscope,
    tone: "sky",
    items: [
      { label: "العملاء", path: "/customers", icon: Users, permission: "customers.view" },
      { label: "فحص النظر", path: "/eye-exams", icon: Eye, permission: "prescriptions.view" },
    ],
  },
  {
    title: "المخزون",
    icon: Boxes,
    tone: "violet",
    items: [
      { label: "الأصناف والأرصدة", path: "/inventory", icon: Package, permission: "inventory.view" },
      { label: "أصناف بدون تكلفة", path: "/inventory/unknown-cost", icon: Coins, permissions: ["inventory.manage", "inventory.view_cost"], requiresAllBranches: true },
      { label: "فواتير الشراء", path: "/purchases", icon: ArrowDownToLine, permission: "inventory.receive" },
      { label: "مرتجعات المشتريات", path: "/purchase-returns", icon: RotateCcw, permission: "purchases.view" },
      { label: "الموردون", path: "/suppliers", icon: Truck, permission: "inventory.receive" },
      { label: "التحويلات", path: "/transfers", icon: ArrowLeftRight, permission: "transfers.create" },
    ],
  },
  {
    title: "المالية",
    icon: Landmark,
    tone: "emerald",
    items: [
      { label: "الفواتير والمرتجعات", path: "/invoices", icon: ReceiptText, permission: "invoices.view" },
      { label: "التأمين", path: "/insurance", icon: Shield, permission: "insurance.view" },
      { label: "المصاريف", path: "/expenses", icon: TrendingUp, permission: "expenses.view" },
      { label: "الخزينة", path: "/treasury", icon: Wallet, permission: "treasury.view" },
      { label: "دفتر اليومية", path: "/journal", icon: BookOpen, permission: "journal.view" },
      { label: "الأصول الثابتة", path: "/journal/fixed-assets", icon: Building2, permissions: ["purchases.pay", "reports.profit"] },
      { label: "إقفال ضريبة القيمة المضافة", path: "/journal/vat-returns", icon: FileCheck2, permissions: ["purchases.pay", "reports.profit"] },
      { label: "القوائم المالية", path: "/journal/statements", icon: BookOpen, permission: "journal.view" },
      { label: "الرواتب والعمولات والسلف", path: "/journal/payroll", icon: Wallet, permission: "purchases.pay" },
      { label: "زاتكا", path: "/zatca", icon: LayoutGrid, permission: "zatca.view" },
      { label: "التقارير", path: "/reports", icon: BarChart2, permission: "reports.sales" },
    ],
  },
  {
    title: "الإدارة",
    icon: SlidersHorizontal,
    tone: "amber",
    items: [
      { label: "الموظفون", path: "/employees", icon: UserCog, permission: "team.manage" },
      { label: "الأدوار والصلاحيات", path: "/roles", icon: KeyRound, permission: "roles.manage" },
      { label: "إعدادات المحل", path: "/settings", icon: Settings, permission: "settings.manage" },
    ],
  },
];
