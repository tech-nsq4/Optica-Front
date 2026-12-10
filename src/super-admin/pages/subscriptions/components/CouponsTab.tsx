import { useState } from "react";
import { Plus, X, ChevronDown } from "lucide-react";
import { useCoupons, useCreateCoupon } from "@/super-admin/hooks/useBilling";
import type { Coupon } from "@/super-admin/services/billing.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const durationLabels: Record<string, string> = {
  first_month:    "أول شهر",
  first_3_months: "أول 3 أشهر",
  first_6_months: "أول 6 أشهر",
  forever:        "دائم",
};

function formatDate(iso: string | null) {
  if (!iso) return "بلا نهاية";
  return new Date(iso).toLocaleDateString("ar-SA", { day: "numeric", month: "short", year: "numeric" });
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function NewCouponModal({ onClose }: { onClose: () => void }) {
  const createCoupon = useCreateCoupon();
  const [code,     setCode]     = useState("");
  const [discount, setDiscount] = useState("15");
  const [duration, setDuration] = useState("first_month");
  const [limit,    setLimit]    = useState("30");
  const [error,    setError]    = useState("");

  function handleSave() {
    setError("");
    if (!code.trim()) return setError("الرمز مطلوب");
    createCoupon.mutate(
      {
        code:           code.trim().toUpperCase(),
        discount_type:  "percent",
        discount_value: Number(discount),
        duration,
        usage_limit:    Number(limit),
      },
      {
        onSuccess: onClose,
        onError: (err) => setError(err instanceof Error ? err.message : "حدث خطأ"),
      }
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white" dir="rtl" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-bold text-slate-800">كوبون جديد</h3>
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">الرمز <span className="text-red-400">*</span></label>
              <input dir="ltr" value={code} onChange={e => setCode(e.target.value.toUpperCase())}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">الخصم %</label>
              <div className="flex items-stretch rounded-lg border border-slate-200 overflow-hidden focus-within:border-indigo-400 transition">
                <input dir="ltr" value={discount} onChange={e => setDiscount(e.target.value)}
                  className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
                <span className="flex items-center px-3 text-xs font-medium text-slate-500 bg-slate-50 shrink-0">%</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">المدة</label>
              <div className="relative">
                <select dir="rtl" value={duration} onChange={e => setDuration(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition cursor-pointer">
                  <option value="first_month">أول شهر</option>
                  <option value="first_3_months">أول 3 أشهر</option>
                  <option value="first_6_months">أول 6 أشهر</option>
                  <option value="forever">دائم</option>
                </select>
                <ChevronDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">حد الاستخدام</label>
              <input dir="ltr" value={limit} onChange={e => setLimit(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <button onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">إلغاء</button>
          <button onClick={handleSave} disabled={createCoupon.isPending}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-70">
            {createCoupon.isPending ? "جارٍ الإنشاء..." : "إنشاء"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Tab ──────────────────────────────────────────────────────────────────────

export function CouponsTab() {
  const { data, isLoading } = useCoupons();
  const coupons = data?.data.coupons ?? [];
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className="card overflow-hidden" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 transition cursor-pointer">
            <Plus className="h-3.5 w-3.5" />
            كوبون جديد
          </button>
          <h2 className="text-sm font-bold text-slate-800">الكوبونات</h2>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50">
                {["الرمز", "الخصم", "المدة", "الصلاحية", "الاستخدام", "الحالة"].map(h => (
                  <th key={h} className="border border-slate-200 px-4 py-3 text-right text-xs font-semibold text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {coupons.length === 0 ? (
                <tr>
                  <td colSpan={6} className="border border-slate-200 px-4 py-16 text-center text-sm text-slate-400">
                    لا توجد كوبونات بعد
                  </td>
                </tr>
              ) : coupons.map((c: Coupon) => (
                <tr key={c.id} className="hover:bg-slate-50 transition cursor-pointer">
                  <td className="border border-slate-200 px-4 py-3 text-sm font-mono font-bold text-indigo-600">{c.code}</td>
                  <td className="border border-slate-200 px-4 py-3 text-sm text-slate-700">
                    {c.discount_value}{c.discount_type === "percent" ? "%" : " ر.س"}
                  </td>
                  <td className="border border-slate-200 px-4 py-3 text-sm text-slate-600">{durationLabels[c.duration] ?? c.duration}</td>
                  <td className="border border-slate-200 px-4 py-3 text-sm text-slate-500">{formatDate(c.ends_at)}</td>
                  <td className="border border-slate-200 px-4 py-3 text-sm font-mono text-slate-600">{c.used_count} / {c.usage_limit}</td>
                  <td className="border border-slate-200 px-4 py-3">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${c.is_active ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"}`}>
                      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                      {c.is_active ? "نشط" : "موقوف"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && <NewCouponModal onClose={() => setShowModal(false)} />}
    </>
  );
}
