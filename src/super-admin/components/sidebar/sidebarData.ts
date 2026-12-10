import {
  LayoutDashboard,
  Store,
  CreditCard,
  Layers,
  MessageCircle,
  BarChart2,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SidebarItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: number;
}

export interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

// ─── Data ─────────────────────────────────────────────────────────────────────

export const sidebarGroups: SidebarGroup[] = [
  {
    title: "المنصة",
    items: [
      {
        label: "لوحة المنصة",
        path: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "المحلات المشتركة",
        path: "/stores",
        icon: Store,
      },
      {
        label: "الاشتراكات والمدفوعات",
        path: "/subscriptions",
        icon: CreditCard,
      },
      {
        label: "الباقات والأسعار",
        path: "/packages",
        icon: Layers,
      },
    ],
  },
  {
    title: "التشغيل",
    items: [
      {
        label: "الدعم الفني",
        path: "/support",
        icon: MessageCircle,
      },
      {
        label: "حالة الأنظمة",
        path: "/status",
        icon: BarChart2,
      },
    ],
  },
  {
    title: "الإعدادات",
    items: [
      {
        label: "إعدادات المنصة",
        path: "/settings",
        icon: Settings,
      },
      {
        label: "فريق المنصة",
        path: "/team",
        icon: Users,
      },    ],
  },
];
