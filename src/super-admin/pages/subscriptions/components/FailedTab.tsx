import { RotateCw, CheckCircle2, ShieldCheck, Bell, Lock, AlertCircle } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useFailedPayments, useRetryInvoice } from "@/super-admin/hooks/useBilling";
import { formatSAR } from "@/shared/lib/format";
import { Button, Card } from "@/super-admin/components/ui";
import { tintFor } from "./billing-meta";

const MAX_ATTEMPTS = 4;

export function FailedTab() {
  const { data, isLoading, isError, refetch } = useFailedPayments();
  const retry    = useRetryInvoice();
  const payments = data?.data.failed_payments ?? [];

  if (isLoading) {
    return (
      <Card className="flex items-center justify-center p-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="p-14 text-center">
        <p className="text-sm font-semibold text-red-600">تعذّر تحميل المدفوعات الفاشلة</p>
        <Button variant="primary" className="mt-4" onClick={() => refetch()}>إعادة المحاولة</Button>
      </Card>
    );
  }

  const steps = [
    { icon: RotateCw, title: "محاولة يومياً", sub: `لمدة ${MAX_ATTEMPTS} أيام`, tint: "bg-sky-50 text-sky-600" },
    { icon: Bell,     title: "تنبيه للمالك",   sub: "بعد انتهاء المحاولات",       tint: "bg-amber-50 text-amber-600" },
    { icon: Lock,     title: "قراءة فقط",       sub: "بعد 14 يوماً من التعثر",     tint: "bg-red-50 text-red-500" },
  ];

  return (
    <div className="space-y-4">
      {retry.isSuccess && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> تم إرسال طلب إعادة المحاولة.
        </div>
      )}
      {retry.isError && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {retry.error instanceof Error ? retry.error.message : "تعذّرت إعادة المحاولة"}
        </div>
      )}

      <Card className="overflow-hidden">
        {payments.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500"><ShieldCheck className="h-7 w-7" /></span>
            <p className="mt-3 text-sm font-semibold text-slate-700">لا توجد مدفوعات فاشلة</p>
            <p className="mt-1 text-xs text-slate-400">كل التحصيلات تمشي بشكل سليم.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  {["المحل", "المبلغ", "السبب", "المحاولات", "الحالة", ""].map((h, i) => (
                    <th key={i} className={cn("px-4 py-3.5 text-xs font-bold text-slate-500", i === 3 ? "text-center" : "text-right")}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {payments.map(f => {
                  const name = f.subscriber_name ?? "—";
                  const attempts = Number(f.attempts_count) || 0;
                  const busy = retry.isPending && retry.variables === f.id;
                  return (
                    <tr key={f.id} className="transition hover:bg-red-50/30">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-extrabold text-white", tintFor(name))}>
                            {name.trim().charAt(0) || "?"}
                          </span>
                          <span className="text-sm font-bold text-slate-800">{name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-sm font-extrabold text-slate-800">{formatSAR(f.amount)}</td>
                      <td className="px-4 py-3.5 text-sm text-slate-600">{f.reason ?? "—"}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-1.5" title={`${attempts} من ${MAX_ATTEMPTS}`}>
                          {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => (
                            <span key={i} className={cn("h-2 w-2 rounded-full", i < attempts ? "bg-red-400" : "bg-slate-200")} />
                          ))}
                          <span className="mr-1 text-[11px] font-bold text-slate-400">{attempts}/{MAX_ATTEMPTS}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold text-red-600 ring-1 ring-red-100">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                          {f.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-left">
                        <Button icon={RotateCw} loading={busy} disabled={retry.isPending && !busy}
                          onClick={() => retry.mutate(f.id)} className="!px-3 !py-1.5 !text-xs">
                          إعادة المحاولة
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* سياسة التحصيل */}
      <Card className="p-4">
        <p className="mb-3 text-xs font-bold text-slate-500">سياسة التحصيل</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", s.tint)}><Icon className="h-4 w-4" /></span>
                <div>
                  <p className="text-sm font-bold text-slate-700">{i + 1}. {s.title}</p>
                  <p className="text-[11px] text-slate-400">{s.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}