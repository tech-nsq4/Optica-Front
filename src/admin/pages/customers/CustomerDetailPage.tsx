import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ChevronLeft, Loader2, Monitor, Eye, Calendar, Pencil } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { isOnOrAfterToday } from "@/shared/utils/date";
import { SHADOW, type Customer } from "./customersData";
import { CustomerSidebar } from "./components/CustomerSidebar";
import { RxCard } from "./components/RxCard";
import { OrdersTab, InvoicesTab, NotesTab } from "./components/DetailTabs";
import { useCustomer } from "@/admin/hooks/useCustomers";
import { useAdminInsurers } from "@/admin/hooks/useInsurers";

const AVATAR_COLORS = [
  "bg-indigo-100 text-indigo-600",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100  text-amber-700",
  "bg-rose-100   text-rose-700",
  "bg-cyan-100   text-cyan-700",
];

type TabKey = "rx" | "orders" | "invoices" | "notes";

export function CustomerDetailPage() {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useCustomer(Number(id));
  const { data: insurersData } = useAdminInsurers();
  const insurersMap = Object.fromEntries(
    (insurersData?.data.insurers ?? []).map(i => [i.id, i.name_ar || i.name])
  );
  const [activeTab, setActiveTab] = useState<TabKey>("rx");

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  const apiCustomer = data?.data.customer;

  if (!apiCustomer) {
    return (
      <div className="flex h-64 items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-slate-400 text-sm mb-3">العميل غير موجود</p>
          <button onClick={() => navigate("/customers")}
            className="text-indigo-500 text-sm hover:underline cursor-pointer">
            العودة للعملاء
          </button>
        </div>
      </div>
    );
  }

  // adapt API customer to the shape the existing components expect
  const customer: Customer = {
    id:             String(apiCustomer.id),
    name:           apiCustomer.name,
    initials:       apiCustomer.name.slice(0, 1),
    phone:          apiCustomer.phone,
    idNumber:       apiCustomer.national_id ?? undefined,
    dob:            apiCustomer.birth_date ?? undefined,
    gender:         apiCustomer.gender === "male" ? "ذكر" : apiCustomer.gender === "female" ? "أنثى" : undefined,
    contactChannel: "واتساب" as const,
    isB2B:          apiCustomer.is_business,
    branch:         "—", // TODO: Get branch from last visit/invoice via API
    createdAt:      apiCustomer.created_at?.slice(0, 10) ?? "",
    visits:         apiCustomer.visits_count ?? 0,
    totalPurchases: apiCustomer.total_purchases ?? 0,
    lastExamDate:   apiCustomer.last_exam_date ?? undefined,
    nextExamDate:   undefined, // TODO: implement from API
    nextExamLate:   undefined, // TODO: implement from API
    consentExam:    apiCustomer.health_data_consent,
    consentMarketing: apiCustomer.marketing_consent,
    rx:             [], // TODO: fetch prescriptions from API
    insurance: apiCustomer.insurance ? {
      company:      (insurersMap[apiCustomer.insurance.insurer_id] ?? apiCustomer.insurance.insurer_name ?? "بدون") as never,
      policyNo:     apiCustomer.insurance.policy_no,
      memberNo:     apiCustomer.insurance.member_no,
      tier:         (apiCustomer.insurance.class ?? "عادي") as never,
      ceiling:      apiCustomer.insurance.optical_cap,
      usedThisYear: 0,
      expiryDate:   apiCustomer.insurance.expires_at,
      status:       isOnOrAfterToday(apiCustomer.insurance.expires_at)
        ? "ساري"
        : "منتهية",
    } : undefined,
  };

  const color = AVATAR_COLORS[Number(apiCustomer.id) % AVATAR_COLORS.length];

  const tabs: { key: TabKey; label: string }[] = [
    { key: "rx",       label: "الوصفات" },
    { key: "orders",   label: "طلبات النظارات" },
    { key: "invoices", label: "الفواتير" },
    { key: "notes",    label: "الملاحظات" },
  ];

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">

      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-4">
        <Link to="/customers" className="hover:text-indigo-500 transition">العملاء</Link>
        <ChevronLeft className="h-3 w-3" />
        <span className="font-semibold text-slate-600">{customer.name}</span>
      </div>

      {/* Header */}
      <div className="rounded-2xl bg-white px-6 py-5 mb-5" style={{ boxShadow: SHADOW }}>
        <div className="flex flex-wrap items-start gap-5">
          <div className={cn("flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-extrabold", color)}>
            {customer.initials}
          </div>
          <div className="flex-1 text-right min-w-0">
            <h1 className="text-2xl font-extrabold text-slate-800">{customer.name}</h1>
            <p className="text-sm text-slate-400 mt-1" dir="ltr">{customer.phone}</p>
            <p className="text-xs text-slate-400 mt-1">
              عميل{customer.gender === "أنثى" ? "ة" : ""} منذ {customer.createdAt} · {customer.visits} زيارات
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button onClick={() => navigate("/pos")}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-600 transition cursor-pointer active:scale-95">
              <Monitor className="h-4 w-4" />بيع
            </button>
            <button onClick={() => navigate("/eye-exams/new")}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
              <Eye className="h-4 w-4 text-slate-400" />فحص جديد
            </button>
            <button onClick={() => navigate("/appointments")}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
              <Calendar className="h-4 w-4 text-slate-400" />موعد
            </button>
            <button onClick={() => navigate(`/customers/${apiCustomer.id}/edit`)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
              <Pencil className="h-4 w-4 text-slate-400" />تعديل
            </button>
          </div>
        </div>

        {/* Summary stats */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-6">
          <div className="text-right">
            <p className="text-xl font-extrabold text-slate-800">
              {((customer.totalPurchases ?? 0) / 100).toLocaleString("ar-SA", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ر.س
            </p>
            <p className="text-xs text-slate-400 mt-0.5">إجمالي المشتريات</p>
          </div>
          {customer.lastExamDate && (
            <div className="text-right">
              <p className="text-sm font-bold text-slate-700">{customer.lastExamDate}</p>
              <p className="text-xs text-slate-400 mt-0.5">آخر فحص</p>
            </div>
          )}
          {customer.nextExamDate && (
            <div className="text-right">
              <p className={cn("text-sm font-bold", customer.nextExamLate ? "text-amber-600" : "text-slate-700")}>
                {customer.nextExamLate ? `متأخر ${customer.nextExamLate} يوم` : customer.nextExamDate}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">الفحص القادم</p>
            </div>
          )}
          {customer.insurance && (
            <div className="text-right">
              <p className={cn("text-sm font-bold",
                customer.insurance.status === "ساري" ? "text-emerald-700" : "text-rose-600")}>
                {customer.insurance.company} · {customer.insurance.tier}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">التأمين</p>
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <CustomerSidebar customer={customer} />
        </div>
        <div className="lg:col-span-2 flex flex-col gap-5">

          {/* Tabs */}
          <div className="flex items-center gap-1 rounded-2xl bg-white px-4 py-3 overflow-x-auto" style={{ boxShadow: SHADOW }}>
            {tabs.map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer whitespace-nowrap",
                  activeTab === tab.key
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                )}>
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "rx" && (
            <div className="space-y-4">
              {customer.rx.length === 0 ? (
                <div className="rounded-2xl bg-white p-10 text-center" style={{ boxShadow: SHADOW }}>
                  <p className="text-sm text-slate-400">لا توجد وصفات بعد</p>
                </div>
              ) : (
                customer.rx.map(rx => <RxCard key={rx.id} rx={rx} />)
              )}
            </div>
          )}
          {activeTab === "orders"   && <OrdersTab   customerName={customer.name} />}
          {activeTab === "invoices" && <InvoicesTab  customer={customer} />}
          {activeTab === "notes"    && <NotesTab />}
        </div>
      </div>
    </div>
  );
}
