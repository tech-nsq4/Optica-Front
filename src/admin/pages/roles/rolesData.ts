export const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Permission {
  key: string; // "dashboard.view"
  label: string; // "عرض لوحة التحكم"
  description: string; // "المؤشرات والتبسيطات لفروعه"
}

export interface PermissionGroup {
  key: string;
  label: string;
  permissions: Permission[];
}

export interface Role {
  id: string;
  name: string;
  isSystem: boolean; // دور نظامي لا يمكن حذفه
  employeeCount: number;
  permissions: string[]; // array of permission keys
  basedOn?: string; // role id to copy from
}

// ─── Permission Groups ────────────────────────────────────────────────────────

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    key: "dashboard",
    label: "لوحة التحكم",
    permissions: [
      {
        key: "dashboard.view",
        label: "عرض لوحة التحكم",
        description: "المؤشرات والتبسيطات لفروعه",
      },
      {
        key: "dashboard.all_branches",
        label: "مقارنة كل الفروع",
        description: "يرى أرقام الفروع الأخرى",
      },
    ],
  },
  {
    key: "pos",
    label: "نقطة البيع",
    permissions: [
      {
        key: "pos.sell",
        label: "البيع وإصدار الفواتير",
        description: "إنشاء فاتورة بيع جديدة",
      },
      {
        key: "pos.discount",
        label: "تعليق الفواتير واستكمالها",
        description: "الفواتير المعلقة والمسودات",
      },
      {
        key: "pos.refund",
        label: "إصدار المرتجعات",
        description: "استرداد مبالغ وإلغاء فواتير",
      },
      {
        key: "pos.price_override",
        label: "تعديل السعر يدوياً",
        description: "تجاوز السعر الافتراضي للصنف",
      },
      {
        key: "pos.cash_drawer",
        label: "فتح درج النقد",
        description: "بدون إنشاء حركة مالية",
      },
      {
        key: "pos.daily_close",
        label: "إغلاق اليوم",
        description: "جرد الصندوق وإنهاء الوردية",
      },
    ],
  },
  {
    key: "orders",
    label: "طلبات النظارات",
    permissions: [
      {
        key: "orders.view",
        label: "عرض الطلبات",
        description: "قائمة وتفاصيل الطلبات",
      },
      {
        key: "orders.move",
        label: "نقل الطلب بين المراحل",
        description: "من المعمل للجودة للتسليم",
      },
      {
        key: "orders.deliver",
        label: "تسليم النظارة وتحصيل المتبقي",
        description: "تأكيد الاستلام وقفل الطلب",
      },
      {
        key: "orders.send_to_lab",
        label: "إرسال للمعمل الخارجي",
        description: "إنشاء أمر عمل لمعمل خارجي",
      },
    ],
  },
  {
    key: "appointments",
    label: "المواعيد",
    permissions: [
      {
        key: "appointments.view",
        label: "عرض جدول المواعيد",
        description: "كل المواعيد في فروعه",
      },
      {
        key: "appointments.book",
        label: "حجز مواعيد جديدة",
        description: "إضافة وتعديل المواعيد",
      },
      {
        key: "appointments.cancel",
        label: "إلغاء مواعيد",
        description: "حذف أو إلغاء موعد",
      },
    ],
  },
  {
    key: "eye_exams",
    label: "فحص النظر",
    permissions: [
      {
        key: "exams.view",
        label: "عرض الفحوصات",
        description: "قراءة الوصفات المحفوظة",
      },
      {
        key: "exams.create",
        label: "إنشاء فحص جديد",
        description: "إدخال وصفة وحفظها",
      },
      {
        key: "exams.edit",
        label: "تعديل الوصفة",
        description: "تصحيح وصفة محفوظة",
      },
    ],
  },
  {
    key: "customers",
    label: "العملاء",
    permissions: [
      {
        key: "customers.view",
        label: "عرض ملفات العملاء",
        description: "البيانات الشخصية والوصفات",
      },
      {
        key: "customers.create",
        label: "إضافة عميل جديد",
        description: "إنشاء ملف عميل",
      },
      {
        key: "customers.edit",
        label: "تعديل بيانات العميل",
        description: "تحديث الهوية والتأمين",
      },
      {
        key: "customers.delete",
        label: "حذف / دمج العملاء",
        description: "دمج ملفات مكررة أو الحذف",
      },
    ],
  },
  {
    key: "inventory",
    label: "المخزون",
    permissions: [
      {
        key: "inventory.view",
        label: "عرض الأصناف والأرصدة",
        description: "كمية المخزون لكل فرع",
      },
      {
        key: "inventory.adjust",
        label: "تسوية المخزون",
        description: "إضافة أو حذف كميات يدوياً",
      },
      {
        key: "inventory.transfers",
        label: "التحويلات بين الفروع",
        description: "إرسال واستقبال المخزون",
      },
      {
        key: "inventory.purchases",
        label: "فواتير الشراء",
        description: "إنشاء وتسجيل فواتير الموردين",
      },
    ],
  },
  {
    key: "finance",
    label: "المالية",
    permissions: [
      {
        key: "finance.invoices",
        label: "الفواتير والمرتجعات",
        description: "عرض كل الفواتير المالية",
      },
      {
        key: "finance.reports",
        label: "التقارير المالية",
        description: "الإيرادات والمصروفات والأرباح",
      },
      {
        key: "finance.expenses",
        label: "إدارة المصروفات",
        description: "تسجيل المصروفات اليومية",
      },
      {
        key: "finance.insurance",
        label: "مطالبات التأمين",
        description: "إرسال واستقبال مطالبات التأمين",
      },
      {
        key: "finance.zatca",
        label: "إدارة زاتكا",
        description: "الفواتير الإلكترونية والتسوية",
      },
    ],
  },
  {
    key: "admin",
    label: "الإدارة",
    permissions: [
      {
        key: "admin.employees",
        label: "إدارة الموظفين",
        description: "إضافة وتعديل وتعليق الموظفين",
      },
      {
        key: "admin.roles",
        label: "إدارة الأدوار والصلاحيات",
        description: "إنشاء وتعديل الأدوار",
      },
      {
        key: "admin.settings",
        label: "إعدادات المحل",
        description: "الفروع والهوية والإعدادات العامة",
      },
      {
        key: "admin.branches",
        label: "إدارة الفروع",
        description: "إضافة وتعديل الفروع",
      },
    ],
  },
];

// ─── All permission keys ──────────────────────────────────────────────────────

export const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((g) =>
  g.permissions.map((p) => p.key),
);

// ─── Roles ────────────────────────────────────────────────────────────────────

export const MOCK_ROLES: Role[] = [
  {
    id: "owner",
    name: "مالك المحل",
    isSystem: true,
    employeeCount: 1,
    permissions: ALL_PERMISSIONS,
  },
  {
    id: "branch_manager",
    name: "مدير فرع",
    isSystem: false,
    employeeCount: 1,
    permissions: [
      "dashboard.view",
      "dashboard.all_branches",
      "pos.sell",
      "pos.discount",
      "pos.refund",
      "pos.daily_close",
      "orders.view",
      "orders.move",
      "orders.deliver",
      "orders.send_to_lab",
      "appointments.view",
      "appointments.book",
      "appointments.cancel",
      "exams.view",
      "exams.create",
      "exams.edit",
      "customers.view",
      "customers.create",
      "customers.edit",
      "inventory.view",
      "inventory.adjust",
      "inventory.transfers",
      "finance.invoices",
      "finance.reports",
      "finance.expenses",
      "admin.employees",
    ],
  },
  {
    id: "optician",
    name: "أخصائي بصريات",
    isSystem: false,
    employeeCount: 2,
    permissions: [
      "dashboard.view",
      "pos.sell",
      "pos.discount",
      "orders.view",
      "orders.move",
      "orders.deliver",
      "appointments.view",
      "appointments.book",
      "exams.view",
      "exams.create",
      "exams.edit",
      "customers.view",
      "customers.create",
      "customers.edit",
      "inventory.view",
    ],
  },
  {
    id: "cashier",
    name: "كاشير",
    isSystem: false,
    employeeCount: 3,
    permissions: [
      "dashboard.view",
      "pos.sell",
      "pos.discount",
      "pos.cash_drawer",
      "orders.view",
      "orders.deliver",
      "appointments.view",
      "customers.view",
      "customers.create",
      "inventory.view",
    ],
  },
  {
    id: "warehouse",
    name: "مسؤول مخزون",
    isSystem: false,
    employeeCount: 1,
    permissions: [
      "dashboard.view",
      "inventory.view",
      "inventory.adjust",
      "inventory.transfers",
      "inventory.purchases",
      "orders.view",
    ],
  },
  {
    id: "accountant",
    name: "محاسب",
    isSystem: false,
    employeeCount: 1,
    permissions: [
      "dashboard.view",
      "dashboard.all_branches",
      "finance.invoices",
      "finance.reports",
      "finance.expenses",
      "finance.insurance",
      "finance.zatca",
      "inventory.view",
      "customers.view",
    ],
  },
];
