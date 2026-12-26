export const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export type Tab =
  | "entity"
  | "branches"
  | "brands"
  | "categories"
  | "insurers"
  | "examiners"
  | "identity"
  | "sales"
  | "lens"
  | "messages"
  | "subscription";

export const TABS: { key: Tab; label: string; requiresSettingsManage?: boolean }[] = [
  { key: "entity",       label: "المنشأة" },
  { key: "branches",     label: "الفروع" },
  { key: "brands",       label: "الماركات" },
  { key: "categories",   label: "الفئات" },
  { key: "insurers",     label: "شركات التأمين" },
  { key: "examiners",    label: "الأخصائيين" },
  { key: "identity",     label: "الهوية" },
  { key: "sales",        label: "البيع والضريبة" },
  { key: "lens",         label: "العدسات والطلاءات", requiresSettingsManage: true },
  { key: "messages",     label: "رسائل العملاء" },
  { key: "subscription", label: "الاشتراك والفوترة" },
];

export const MSG_TEMPLATES = [
  {
    key: "ready",
    label: "جاهزية النظارة",
    defaultOn: true,
    text: "مرحباً {الاسم}، نظارتك جاهزة للاستلام في نظارات النخبة – {الفرع}. المتبقي {المبلغ} ر.س. رقم الطلب {رقم_الطلب}.",
  },
  {
    key: "appt",
    label: "تأكيد وتذكير الموعد",
    defaultOn: true,
    text: "موعدك في {الفرع} يوم {التاريخ} الساعة {الوقت} مع {الأخصائي}. للإلغاء: {رابط}",
  },
  {
    key: "exam",
    label: "تذكير الفحص السنوي",
    defaultOn: false,
    text: "مرحباً {الاسم}، مضى عام على آخر فحص لنظرك. احجز موعدك: {رابط_الحجز}",
  },
];

export const SUB_INVOICES = [
  { id: "SUB-2026-10", date: "أكتوبر 2026", amount: 1031.55, status: "مدفوعة" },
  { id: "SUB-2026-09", date: "سبتمبر 2026", amount: 1031.55, status: "مدفوعة" },
];

export const COLOR_OPTIONS = [
  { label: "بترول", value: "#0E5E6F" },
  { label: "أزرق", value: "#2563EB" },
  { label: "بنفسجي", value: "#7C3AED" },
  { label: "عنّابي", value: "#BE123C" },
];
