import { useState } from "react";
import { Plus, Ticket, Copy, Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useCoupons, useCreateCoupon } from "@/super-admin/hooks/useBilling";
import type { Coupon } from "@/super-admin/services/billing.service";
import { formatDate, formatSAR } from "@/shared/lib/format";
import {
  Button, Card, ErrorText, Field, Modal, ModalFooter, Select, inputCls,
} from "@/super-admin/components/ui";

const DURATIONS = [
  { value: "first_month",    label: "أول شهر" },
  { value: "first_3_months", label: "أول 3 أشهر" },
  { value: "first_6_months", label: "أول 6 أشهر" },
  { value: "forever",        label: "دائم" },
];
const durationLabel = (v: string) => DURATIONS.find(d => d.value === v)?.label ?? v;

// ─── نافذة كوبون جديد ─────────────────────────────────────────────────────────
function NewCouponModal({ onClose }: { onClose: () => void }) {
  const create = useCreateCoupon();
  const [code, setCode]         = useState("");
  const [discount, setDiscount] = useState("15");
  const [duration, setDuration] = useState("first_month");
  const [limit, setLimit]       = useState("30");
  const [error, setError]       = useState("");

  function submit() {
    const c = code.trim().toUpperCase();
    const d = Number(discount);
    const l = Number(limit);
    if (!c)                              return setError("الرمز مطلوب");
    if (!/^[A-Z0-9_-]{3,20}$/.test(c))   return setError("الرمز من 3 إلى 20 حرفاً (حروف إنجليزية وأرقام و - _ فقط)");
    if (!Number.isFinite(d) || d <= 0 || d > 100) return setError("الخصم لازم يكون بين 1 و 100");
    if (!Number.isInteger(l) || l < 1)   return setError("حد الاستخدام لازم يكون رقماً صحيحاً أكبر من صفر");
    setError("");
    create.mutate(
      { code: c, discount_type: "percent", discount_value: d, duration, usage_limit: l },
      { onSuccess: onClose, onError: e => setError(e instanceof Error ? e.message : "حدث خطأ") }
    );
  }

  return (
    <Modal title="كوبون جديد" subtitle="خصم بنسبة مئوية على اشتراك المحل" icon={Ticket} onClose={onClose}>
      <div className="space-y-4">
        <Field label="الرمز" required htmlFor="coupon-code">
          <input
            id="coupon-code" dir="ltr" value={code} placeholder="OPTIC2026"
            onChange={e => { setCode(e.target.value.toUpperCase().replace(/\s/g, "")); setError(""); }}
            className={cn(inputCls, "text-right font-mono font-bold tracking-wider")}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="الخصم" required htmlFor="coupon-discount">
            <div dir="ltr" className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100">
              <input
                id="coupon-discount" inputMode="decimal" value={discount}
                onChange={e => { setDiscount(e.target.value.replace(/[^\d.]/g, "")); setError(""); }}
                className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-right text-sm font-bold outline-none"
              />
              <span className="border-l border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs font-bold text-slate-500">%</span>
            </div>
          </Field>
          <Field label="حد الاستخدام" htmlFor="coupon-limit">
            <input
              id="coupon-limit" dir="ltr" inputMode="numeric" value={limit}
              onChange={e => { setLimit(e.target.value.replace(/\D/g, "")); setError(""); }}
              className={cn(inputCls, "text-right font-bold")}
            />
          </Field>
        </div>

        <Field label="مدة الخصم">
          <Select value={duration} onChange={setDuration} options={DURATIONS} />
        </Field>

        <ErrorText>{error}</ErrorText>
      </div>
      <ModalFooter>
        <Button variant="primary" loading={create.isPending} onClick={submit}>إنشاء الكوبون</Button>
        <Button onClick={onClose}>إلغاء</Button>
      </ModalFooter>
    </Modal>
  );
}

// ─── نسخ الرمز ────────────────────────────────────────────────────────────────
function CodeChip({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* غير مدعوم */ }
  }
  return (
    <button
      onClick={copy}
      title="نسخ الرمز"
      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-indigo-200 bg-indigo-50/60 px-3 py-1.5 transition hover:bg-indigo-50"
    >
      <span dir="ltr" className="font-mono text-sm font-extrabold tracking-wider text-indigo-700">{code}</span>
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5 text-indigo-300" />}
    </button>
  );
}

// ─── التاب ────────────────────────────────────────────────────────────────────
export function CouponsTab() {
  const { data, isLoading, isError, refetch } = useCoupons();
  const coupons = data?.data.coupons ?? [];
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Ticket className="h-4 w-4" /></span>
            <h2 className="text-sm font-bold text-slate-800">الكوبونات</h2>
            {!isLoading && <span className="rounded-md bg-slate-100 px-1.5 text-[11px] font-bold text-slate-500">{coupons.length}</span>}
          </div>
          <Button variant="primary" icon={Plus} onClick={() => setShowModal(true)}>كوبون جديد</Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          </div>
        ) : isError ? (
          <div className="py-14 text-center">
            <p className="text-sm font-semibold text-red-600">تعذّر تحميل الكوبونات</p>
            <Button variant="primary" className="mt-4" onClick={() => refetch()}>إعادة المحاولة</Button>
          </div>
        ) : coupons.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-300"><Ticket className="h-7 w-7" /></span>
            <p className="mt-3 text-sm font-semibold text-slate-600">لا توجد كوبونات بعد</p>
            <p className="mt-1 text-xs text-slate-400">أنشئ أول كوبون لعروض المبيعات والمعارض.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  {["الرمز", "الخصم", "المدة", "الصلاحية", "الاستخدام", "الحالة"].map((h, i) => (
                    <th key={h} className={cn("px-4 py-3.5 text-xs font-bold text-slate-500", i === 5 ? "text-center" : "text-right")}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {coupons.map((c: Coupon) => {
                  const used  = Number(c.used_count) || 0;
                  const limit = Number(c.usage_limit) || 0;
                  const pct   = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
                  return (
                    <tr key={c.id} className="transition hover:bg-indigo-50/40">
                      <td className="px-4 py-3.5"><CodeChip code={c.code} /></td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-sm font-extrabold text-emerald-700">
                          {c.discount_type === "percent" ? `${c.discount_value}%` : formatSAR(c.discount_value)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate-600">{durationLabel(c.duration)}</td>
                      <td className="px-4 py-3.5 text-sm text-slate-500">{c.ends_at ? formatDate(c.ends_at) : "بلا نهاية"}</td>
                      <td className="px-4 py-3.5">
                        <div className="w-28">
                          <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                            <span className="text-slate-700">{used} / {limit || "∞"}</span>
                            {limit > 0 && <span className="font-medium text-slate-300">{pct}%</span>}
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                            <div className={cn("h-full rounded-full", pct >= 90 ? "bg-red-400" : "bg-indigo-500")} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ring-1",
                          c.is_active ? "bg-emerald-50 text-emerald-700 ring-emerald-100" : "bg-slate-100 text-slate-500 ring-slate-200"
                        )}>
                          <span className={cn("h-1.5 w-1.5 rounded-full", c.is_active ? "bg-emerald-500" : "bg-slate-400")} />
                          {c.is_active ? "نشط" : "موقوف"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showModal && <NewCouponModal onClose={() => setShowModal(false)} />}
    </>
  );
}