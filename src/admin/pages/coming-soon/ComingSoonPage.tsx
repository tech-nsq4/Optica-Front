import { useLocation } from "react-router-dom";
import { Construction } from "lucide-react";

// Map of route segments to Arabic labels
const routeLabels: Record<string, string> = {
  customers:     "العملاء",
  "eye-exams":   "فحوصات النظر",
  prescriptions: "الوصفات الطبية",
  appointments:  "المواعيد",
  pos:           "نقطة البيع",
  orders:        "الطلبات",
  invoices:      "الفواتير",
  lab:           "المعمل",
  inventory:     "المخزون",
  purchases:     "المشتريات",
  suppliers:     "الموردون",
  transfers:     "التحويلات",
  expenses:      "المصروفات والتكاليف",
  insurance:     "التأمين",
  zatca:         "ZATCA",
  reports:       "التقارير",
  employees:     "الموظفون",
  roles:         "الأدوار والصلاحيات",
  settings:      "الإعدادات",
};

export function ComingSoonPage() {
  const location = useLocation();
  const segment = location.pathname.split("/").pop() ?? "";
  const label = routeLabels[segment] ?? segment;

  return (
    <div className="flex h-full min-h-[calc(100vh-3.5rem)] items-center justify-center p-6" dir="rtl">
      <div className="text-center space-y-4 max-w-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
          <Construction className="h-8 w-8 text-indigo-500" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">{label}</h2>
          <p className="mt-1.5 text-sm text-slate-500">
            هذا القسم قيد التطوير وسيكون متاحاً قريباً
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
          قريباً
        </div>
      </div>
    </div>
  );
}
