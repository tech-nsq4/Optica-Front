import { useState } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { usePlans, useDeletePlan } from "@/super-admin/hooks/usePlans";
import { EditPlanModal } from "./components/EditPlanModal";
import type { Plan } from "@/super-admin/services/plans.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const featuresList = [
  { key: "pos",          label: "البيع والعملاء" },
  { key: "prescriptions",label: "الوصفات" },
  { key: "zatca",        label: "زاتكا" },
  { key: "whatsapp",     label: "واتساب" },
  { key: "lab_orders",   label: "طلبات المعمل" },
  { key: "insurance",    label: "التأمين" },
  { key: "appointments", label: "المواعيد" },
  { key: "transfers",    label: "التحويلات" },
  { key: "custom_roles", label: "الأدوار المخصصة" },
  { key: "nphies",       label: "ربط نفيس" },
  { key: "api",          label: "API" },
  { key: "accounting",   label: "ربط المحاسبة" },
];

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-32">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
    </div>
  );
}

export function PackagesPage() {
  const { data, isLoading } = usePlans();
  const plans = data?.data.plans ?? [];

  const [editPlan,    setEditPlan]    = useState<Plan | null | "new">(null);
  const [deletePlan,  setDeletePlan]  = useState<Plan | null>(null);

  const deleteMutation = useDeletePlan();

  const rows = [
    {
      label: "السعر الشهري",
      render: (p: Plan) => {
        const price = (p.price / 100).toLocaleString("en-US");
        const suffix = p.pricing === "per_branch" ? "/ فرع" : "للمحل";
        return p.price > 0 ? `${price} ر.س ${suffix}` : "حسب العقد";
      },
    },
    {
      label: "المشتركون",
      render: (p: Plan) => {
        const { total, active, trial } = p.subscribers;
        return `${total} (${active} نشط · ${trial} تجربة)`;
      },
    },
    {
      label: "حد الفروع",
      render: (p: Plan) => p.branch_limit != null ? String(p.branch_limit) : "بلا حد",
    },
    {
      label: "حد المستخدمين",
      render: (p: Plan) => p.user_limit != null ? String(p.user_limit) : "بلا حد",
    },
    {
      label: "رسائل شهرياً",
      render: (p: Plan) => p.sms_quota.toLocaleString("en-US"),
    },
    ...featuresList.map(f => ({
      label: f.label,
      render: (p: Plan) => {
        const feats = p.features as Record<string, boolean>;
        return feats[f.key]
          ? <span className="text-emerald-500 font-bold text-base">✓</span>
          : <span className="text-slate-300">—</span>;
      },
    })),
  ];

  if (isLoading) return <PageLoader />;

  return (
    <div className="p-5 max-w-5xl mx-auto space-y-5" dir="rtl">

      {/* Header */}
      <div className="flex items-start justify-between rounded-2xl bg-white px-5 py-4" dir="ltr" style={{ boxShadow: SHADOW }}>
        <button
          onClick={() => setEditPlan("new")}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition cursor-pointer active:scale-95"
        >
          <Plus className="h-4 w-4" />
          باقة جديدة
        </button>
        <div className="text-right">
          <h1 className="text-2xl font-bold text-slate-800">الباقات والأسعار</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            تعديل السعر يسري على المشتركين الجدد فقط، والحاليون عند التجديد بعد إشعار 30 يوماً.
          </p>
        </div>
      </div>

      {/* Plans Table */}
      <div className="card overflow-hidden" style={{ boxShadow: SHADOW }}>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50">
              <th className="border border-slate-200 px-4 py-3 text-right text-xs font-semibold text-slate-500 w-48" />
              {plans.map(p => (
                <th key={p.id} className="border border-slate-200 px-4 py-3 text-center text-sm font-bold text-slate-700">
                  {p.name_ar}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50 transition">
                <td className="border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700">{row.label}</td>
                {plans.map(p => (
                  <td key={p.id} className="border border-slate-200 px-4 py-3 text-sm text-slate-600 text-center">
                    {row.render(p)}
                  </td>
                ))}
              </tr>
            ))}
            {/* Edit / Delete row */}
            <tr className="bg-slate-50">
              <td className="border border-slate-200 px-4 py-3" />
              {plans.map(p => (
                <td key={p.id} className="border border-slate-200 px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => setEditPlan(p)}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                    >
                      تعديل
                    </button>
                    <button
                      onClick={() => setDeletePlan(p)}
                      className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {editPlan === "new" && (
        <EditPlanModal plan={null} onClose={() => setEditPlan(null)} />
      )}
      {editPlan && editPlan !== "new" && (
        <EditPlanModal plan={editPlan} onClose={() => setEditPlan(null)} />
      )}

      {/* Delete Confirmation */}
      {deletePlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeletePlan(null)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-right" dir="rtl" style={{ boxShadow: SHADOW }}>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 mx-auto">
              <Trash2 className="h-6 w-6 text-red-500" />
            </div>
            <h3 className="text-base font-bold text-slate-800 text-center">تعطيل الباقة</h3>
            <p className="mt-2 text-sm text-slate-500 text-center">
              هل أنت متأكد من تعطيل باقة <span className="font-semibold text-slate-700">{deletePlan.name_ar}</span>؟
              <br />لن تظهر للمشتركين الجدد بعد التعطيل.
            </p>
            {deleteMutation.isError && (
              <p className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600 text-center">
                {deleteMutation.error instanceof Error ? deleteMutation.error.message : "حدث خطأ أثناء التعطيل"}
              </p>
            )}
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setDeletePlan(null)}
                disabled={deleteMutation.isPending}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                إلغاء
              </button>
              <button
                onClick={() =>
                  deleteMutation.mutate(deletePlan.id, {
                    onSuccess: () => setDeletePlan(null),
                  })
                }
                disabled={deleteMutation.isPending}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 transition cursor-pointer disabled:opacity-70"
              >
                {deleteMutation.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin" />جارٍ التعطيل...</>
                ) : (
                  "تعطيل"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
