import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Loader2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useAppStore } from "@/shared/store/useAppStore";
import { teamService } from "@/admin/services/team.service";
import type { PayrollRecord } from "@/admin/services/payroll.service";
import {
  useCancelPayroll, useCreateAdvance, useCreatePayroll, usePayPayroll,
  usePayrollAdvances, usePayrollList, usePayrollPreview, useVoidAdvance,
} from "@/admin/hooks/usePayroll";

type Account = "cash" | "bank";
type Action =
  | { kind: "pay" | "cancel"; id: number; month: string }
  | { kind: "void"; id: number };

const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());

const previousMonth = () => {
  const [y, m] = today().split("-").map(Number);
  return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
};

const money = (halalas: number) =>
  (halalas / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const toHalalas = (edit: string | undefined, fallback: number) =>
  edit === undefined ? fallback : Math.round(Number(edit) * 100);

function errorMessage(message: string) {
  const locked = message.match(/Accounting period is locked until (\d{4}-\d{2}-\d{2})/i);
  if (locked)
    return `الفترة المحاسبية مقفولة حتى ${locked[1]}. يلزم فتحها من مسؤول الحسابات قبل التسجيل بهذا التاريخ.`;
  const fiscal = message.match(/Fiscal year (\d{4}) is closed/i);
  return fiscal ? `السنة المالية ${fiscal[1]} مقفولة.` : message;
}
const showError = (error: Error) => toast.error(errorMessage(error.message));

const statusLabel = { accrued: "مستحق", paid: "مصروف", cancelled: "ملغي" } as const;
const card = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm";
const input = "rounded-xl border border-slate-200 px-3 py-2";
const primary = "rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const danger = "rounded-lg bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1 text-sm font-semibold text-slate-600">{label}{children}</label>;
}
const Spinner = () => <Loader2 className="mx-auto animate-spin text-indigo-600" />;

export function PayrollPage() {
  const canManage = useHasPermission("purchases.pay");
  const canViewProfit = useHasPermission("reports.profit");
  const branchSession = useAppStore((s) => s.branchSession);
  const selectedBranchId = useAppStore((s) => s.selectedBranchId);
  const branchChoices = branchSession?.branches ?? [];
  const restricted =
    !!branchSession && !branchSession.all_branches && !branchSession.is_system_admin;
  const currentYear = Number(today().slice(0, 4));

  const [branchId, setBranchId] = useState<number | undefined>();
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(previousMonth);
  const [tab, setTab] = useState<"payroll" | "advances">("payroll");
  const [salaryEdits, setSalaryEdits] = useState<Record<number, string>>({});
  const [deductionEdits, setDeductionEdits] = useState<Record<number, string>>({});
  const [recentPayroll, setRecentPayroll] = useState<PayrollRecord | null>(null);
  const [printJob, setPrintJob] = useState<{ record: PayrollRecord } | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [reason, setReason] = useState("");
  const [payment, setPayment] = useState({ account: "cash" as Account, paid_at: today(), reference: "" });
  const [advance, setAdvance] = useState({
    user_id: "", advance_date: today(), amount: "", account: "cash" as Account, notes: "",
  });

  useEffect(() => {
    setBranchId((current) =>
      restricted
        ? branchSession?.working_branch?.id
        : (current ?? selectedBranchId ?? branchSession?.working_branch?.id ??
          branchSession?.branches?.[0]?.id),
    );
  }, [branchSession, restricted, selectedBranchId]);

  useEffect(() => {
    setSalaryEdits({});
    setDeductionEdits({});
    setAdvance((prev) => ({ ...prev, user_id: "" }));
  }, [branchId, month]);

  useEffect(() => {
    if (printJob) window.print();
  }, [printJob]);

  const payrollList = usePayrollList({ branch_id: branchId, year });
  const previewQuery = usePayrollPreview(branchId ? { branch_id: branchId, month } : undefined);
  const advancesQuery = usePayrollAdvances({ branch_id: branchId });
  const createPayroll = useCreatePayroll();
  const payPayroll = usePayPayroll();
  const cancelPayroll = useCancelPayroll();
  const createAdvance = useCreateAdvance();
  const voidAdvance = useVoidAdvance();
  const employeesQuery = useQuery({
    queryKey: ["payroll", "active-employees", branchId],
    queryFn: () => teamService.list({ status: "active", per_page: 100, branch_id: branchId }),
    enabled: canManage && canViewProfit && tab === "advances" && branchId !== undefined,
  });

  const records = useMemo(() => payrollList.data?.data.payrolls ?? [], [payrollList.data]);
  const recordsToShow =
    recentPayroll &&
    recentPayroll.branch.id === branchId &&
    recentPayroll.month.startsWith(`${year}-`) &&
    !records.some((r) => r.id === recentPayroll.id)
      ? [recentPayroll, ...records]
      : records;

  const rows = (previewQuery.data?.data.lines ?? []).map((line) => {
    const salary = toHalalas(salaryEdits[line.user_id], line.salary);
    const deduction = toHalalas(deductionEdits[line.user_id], line.advance_deduction);
    const net = salary + line.commission - deduction;
    const invalid =
      !Number.isFinite(salary) || !Number.isFinite(deduction) ||
      salary < 0 || deduction < 0 || deduction > line.advance_balance || net < 0;
    return { line, salary, deduction, net, invalid };
  });
  const totals = rows.reduce(
    (t, r) => ({
      salary: t.salary + r.salary,
      commission: t.commission + r.line.commission,
      deduction: t.deduction + r.deduction,
      net: t.net + r.net,
    }),
    { salary: 0, commission: 0, deduction: 0, net: 0 },
  );

  if (!canManage || !canViewProfit)
    return (
      <div className="m-6 rounded-2xl bg-amber-50 p-5 text-sm font-semibold text-amber-800" dir="rtl">
        تحتاج إلى صلاحيتي دفع المشتريات وعرض الأرباح لفتح الرواتب والسلف.
      </div>
    );

  const submitAccrual = () => {
    if (!branchId) return toast.error("اختار الفرع أولاً");
    if (rows.some((r) => r.invalid))
      return toast.error("راجع الصفوف المظللة: الصافي لا يكون سالبًا والخصم لا يتجاوز الرصيد.");
    const overrides = rows.flatMap(({ line, salary, deduction }) => {
      const salaryChanged = salaryEdits[line.user_id] !== undefined;
      const deductionChanged = deductionEdits[line.user_id] !== undefined;
      if (!salaryChanged && !deductionChanged) return [];
      return [{
        user_id: line.user_id,
        ...(salaryChanged && { salary }),
        ...(deductionChanged && { advance_deduction: deduction }),
      }];
    });
    createPayroll.mutate(
      { branch_id: branchId, month, ...(overrides.length ? { lines: overrides } : {}) },
      {
        onSuccess: (response) => {
          setRecentPayroll(response.data.payroll);
          setSalaryEdits({});
          setDeductionEdits({});
          toast.success("تم تسجيل استحقاق الرواتب");
        },
        onError: showError,
      },
    );
  };

  const openAction = (next: Action) => {
    setReason("");
    setPayment({ account: "cash", paid_at: today(), reference: "" });
    setAction(next);
  };

  const done = (message: string, record?: PayrollRecord) => {
    if (record) setRecentPayroll(record);
    setAction(null);
    toast.success(message);
  };

  const confirmAction = () => {
    if (!action) return;
    if (action.kind === "void") {
      const requiredReason = reason.trim();
      if (!requiredReason) return toast.error("اكتب سبب إلغاء السلفة");
      voidAdvance.mutate(
        { id: action.id, payload: { reason: requiredReason } },
        { onSuccess: () => done("تم إلغاء السلفة"), onError: showError },
      );
    } else if (action.kind === "cancel") {
      cancelPayroll.mutate(
        { id: action.id, payload: { reason: reason.trim() || undefined } },
        { onSuccess: (res) => done("تم إلغاء الكشف", res.data.payroll), onError: showError },
      );
    } else {
      if (payment.paid_at < `${action.month}-25` || payment.paid_at > today())
        return toast.error("تاريخ الصرف غير صحيح");
      payPayroll.mutate(
        { id: action.id, payload: { ...payment, reference: payment.reference.trim() || undefined } },
        { onSuccess: (res) => done("تم صرف الكشف", res.data.payroll), onError: showError },
      );
    }
  };
  const actionPending = payPayroll.isPending || cancelPayroll.isPending || voidAdvance.isPending;

  const submitAdvance = (event: FormEvent) => {
    event.preventDefault();
    if (!branchId) return toast.error("اختار الفرع أولاً");
    const userId = Number(advance.user_id);
    const amount = Math.round(Number(advance.amount) * 100);
    if (!userId || !Number.isFinite(amount) || amount <= 0)
      return toast.error("اختار موظفًا وأدخل مبلغًا صحيحًا");
    createAdvance.mutate(
      { ...advance, branch_id: branchId, user_id: userId, amount, notes: advance.notes.trim() || undefined },
      {
        onSuccess: () => {
          toast.success("تم تسجيل السلفة");
          setAdvance((prev) => ({ ...prev, amount: "", notes: "" }));
        },
        onError: showError,
      },
    );
  };

  const editInput = (
    userId: number,
    value: string,
    setter: typeof setSalaryEdits,
    label: string,
    max?: number,
  ) => (
    <input
      type="number" min="0" step="0.01" max={max} value={value} aria-label={label}
      onChange={(e) => setter((prev) => ({ ...prev, [userId]: e.target.value }))}
      className="w-32 rounded-lg border border-slate-200 bg-white px-2 py-1.5"
    />
  );

  const accountSelect = (value: Account, onChange: (account: Account) => void) => (
    <Field label="الحساب">
      <select value={value} onChange={(e) => onChange(e.target.value as Account)} className={input}>
        <option value="cash">الصندوق</option>
        <option value="bank">البنك</option>
      </select>
    </Field>
  );

  return (
    <main className="payroll-page mx-auto max-w-[1500px] space-y-5 p-4 sm:p-6" dir="rtl">
      <style>{`.payroll-page button:not(:disabled) { cursor: pointer; }`}</style>
      <header className="flex items-center gap-3 rounded-3xl bg-gradient-to-bl from-indigo-700 via-indigo-900 to-slate-950 px-6 py-6 text-white">
        <span className="rounded-2xl bg-white/15 p-3"><BookOpen /></span>
        <div>
          <h1 className="text-2xl font-extrabold">الرواتب والعمولات والسلف</h1>
          <p className="mt-1 text-sm text-indigo-200">كشف الاستحقاق والصرف وسلف الموظفين</p>
        </div>
      </header>

      <div className={`flex flex-wrap items-end gap-3 ${card}`}>
        <Field label="الفرع">
          {restricted ? (
            <input readOnly value={branchSession?.working_branch?.name ?? "فرع اليوم"} className={`min-w-48 bg-slate-50 ${input}`} />
          ) : (
            <select
              value={branchId ?? ""}
              onChange={(e) => setBranchId(e.target.value ? Number(e.target.value) : undefined)}
              className={`min-w-48 ${input}`}
            >
              <option value="">اختر الفرع</option>
              {branchChoices.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          )}
        </Field>
        {tab === "payroll" && (
          <>
            <Field label="الشهر">
              <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} className={input} />
            </Field>
            <Field label="سنة السجل">
              <select value={year} onChange={(e) => setYear(Number(e.target.value))} className={`w-28 ${input}`}>
                {Array.from({ length: 8 }, (_, i) => currentYear - i).map((y) => <option key={y}>{y}</option>)}
              </select>
            </Field>
          </>
        )}
        <nav className="mr-auto flex gap-2">
          {([["payroll", "الكشوف"], ["advances", "السلف"]] as const).map(([key, label]) => (
            <button
              key={key} type="button" onClick={() => setTab(key)}
              className={`rounded-xl px-4 py-2 text-sm font-bold ${tab === key ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      {!branchId && <div className="rounded-xl bg-amber-50 p-4 text-amber-800">اختر فرعًا لعرض كشوفه وسلفه.</div>}

      {tab === "payroll" && branchId && (
        <>
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
              <div>
                <h2 className="font-bold text-slate-800">معاينة كشف {month}</h2>
                <p className="text-xs text-slate-500">القيم بالريال</p>
              </div>
              <button
                type="button" onClick={submitAccrual} className={primary}
                disabled={createPayroll.isPending || previewQuery.isLoading || !rows.length}
              >
                {createPayroll.isPending ? "جارٍ التسجيل…" : "تسجيل الاستحقاق"}
              </button>
            </div>
            {previewQuery.isLoading ? (
              <div className="p-12"><Spinner /></div>
            ) : previewQuery.isError ? (
              <p role="alert" className="p-5 text-sm text-rose-700">
                تعذر تحميل المعاينة: {errorMessage(previewQuery.error.message)}
              </p>
            ) : !rows.length ? (
              <p className="p-10 text-center text-sm text-slate-500">لا توجد رواتب أو عمولات للتسجيل لهذا الشهر.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-right text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      {["الموظف", "الراتب (قابل للتعديل)", "العمولة", "رصيد السلفة", "خصم السلفة (قابل للتعديل)", "الصافي"]
                        .map((h) => <th key={h} className="px-4 py-3">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody className="[&_td]:px-4 [&_td]:py-3">
                    {rows.map(({ line, net, invalid }) => (
                      <tr key={line.user_id} className={`border-t border-slate-100 ${invalid ? "bg-rose-50" : ""}`}>
                        <td className="font-semibold">
                          {line.name}
                          <small className="mr-2 text-slate-400">{line.employee_no ?? ""}</small>
                        </td>
                        <td>
                          {editInput(line.user_id, salaryEdits[line.user_id] ?? (line.salary / 100).toFixed(2),
                            setSalaryEdits, `راتب ${line.name}`)}
                        </td>
                        <td className={`font-semibold ${line.commission < 0 ? "text-rose-600" : ""}`}>{money(line.commission)}</td>
                        <td>{money(line.advance_balance)}</td>
                        <td>
                          {editInput(line.user_id, deductionEdits[line.user_id] ?? (line.advance_deduction / 100).toFixed(2),
                            setDeductionEdits, `خصم سلفة ${line.name}`, line.advance_balance / 100)}
                        </td>
                        <td className={`font-bold ${net < 0 ? "text-rose-600" : ""}`}>{money(net)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t-2 border-indigo-100 bg-indigo-50/60 font-bold [&_td]:px-4 [&_td]:py-3">
                    <tr>
                      <td>الإجمالي</td>
                      <td>{money(totals.salary)}</td>
                      <td className={totals.commission < 0 ? "text-rose-600" : ""}>{money(totals.commission)}</td>
                      <td />
                      <td>{money(totals.deduction)}</td>
                      <td>{money(totals.net)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="font-bold text-slate-800">سجل الكشوف</h2>
            {payrollList.isLoading ? (
              <Spinner />
            ) : payrollList.isError ? (
              <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
                تعذر تحميل السجل: {errorMessage(payrollList.error.message)}
              </p>
            ) : !recordsToShow.length ? (
              <p className="rounded-xl bg-white p-5 text-sm text-slate-500">لا توجد كشوف مسجلة لهذه السنة.</p>
            ) : (
              recordsToShow.map((record) => (
                <article key={record.id} className={`flex flex-wrap items-center justify-between gap-4 ${card}`}>
                  <div>
                    <strong>{record.month} · {record.branch.name}</strong>
                    <p className="mt-1 text-xs text-slate-500">
                      {statusLabel[record.status]} · صافي {money(record.total_net)} ر.س
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setPrintJob({ record })} className="rounded-lg bg-slate-100 px-3 py-2 text-sm">
                      طباعة
                    </button>
                    {record.status === "accrued" && record.total_net > 0 && (
                      <button
                        type="button"
                        disabled={today() < `${record.month}-25`}
                        title={`الصرف متاح من ${record.month}-25`}
                        onClick={() => openAction({ kind: "pay", id: record.id, month: record.month })}
                        className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50"
                      >
                        صرف
                      </button>
                    )}
                    {record.status !== "cancelled" && (
                      <button type="button" onClick={() => openAction({ kind: "cancel", id: record.id, month: record.month })} className={danger}>
                        إلغاء
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </section>
        </>
      )}

      {tab === "advances" && branchId && (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <form onSubmit={submitAdvance} className={`space-y-4 ${card}`}>
            <h2 className="flex items-center gap-2 font-bold">
              <Wallet size={18} className="text-indigo-600" /> تسجيل سلفة
            </h2>
            <Field label="الموظف">
              <select required value={advance.user_id} onChange={(e) => setAdvance({ ...advance, user_id: e.target.value })} className={input}>
                <option value="">اختر موظفًا نشطًا</option>
                {(employeesQuery.data?.data.members ?? [])
                  .filter((m) => m.is_active)
                  .map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              {employeesQuery.isError && (
                <small className="text-rose-600">تعذر تحميل الموظفين: {employeesQuery.error.message}</small>
              )}
            </Field>
            <Field label="التاريخ">
              <input required type="date" max={today()} value={advance.advance_date} onChange={(e) => setAdvance({ ...advance, advance_date: e.target.value })} className={input} />
            </Field>
            <Field label="المبلغ بالريال">
              <input required type="number" min="0.01" step="0.01" value={advance.amount} onChange={(e) => setAdvance({ ...advance, amount: e.target.value })} className={input} />
            </Field>
            {accountSelect(advance.account, (account) => setAdvance({ ...advance, account }))}
            <Field label="ملاحظات">
              <input maxLength={120} value={advance.notes} onChange={(e) => setAdvance({ ...advance, notes: e.target.value })} className={input} />
            </Field>
            <button disabled={createAdvance.isPending} className={`w-full ${primary}`}>
              {createAdvance.isPending ? "جارٍ الحفظ…" : "تسجيل السلفة"}
            </button>
          </form>

          {advancesQuery.isLoading ? (
            <Spinner />
          ) : advancesQuery.isError ? (
            <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              تعذر تحميل السلف: {errorMessage(advancesQuery.error.message)}
            </p>
          ) : (
            <section className="space-y-5">
              <div className={card}>
                <h2 className="mb-3 font-bold">أرصدة السلف</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead className="bg-slate-50">
                      <tr>{["الموظف", "إجمالي السلف", "المخصوم", "الرصيد"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr>
                    </thead>
                    <tbody className="[&_td]:p-2">
                      {(advancesQuery.data?.data.balances ?? []).map((b) => (
                        <tr key={b.user_id} className="border-t">
                          <td>{b.name}</td>
                          <td>{money(b.advanced)}</td>
                          <td>{money(b.deducted)}</td>
                          <td className="font-bold">{money(b.balance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className={`space-y-2 ${card}`}>
                <h2 className="font-bold">حركة السلف</h2>
                {(advancesQuery.data?.data.advances ?? []).map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                    <div>
                      <strong>{a.employee.name}</strong>
                      <span className="mx-2 text-slate-400">{a.advance_date}</span>
                      <span className={a.voided ? "text-slate-400 line-through" : "font-semibold"}>{money(a.amount)} ر.س</span>
                      <p className="text-xs text-slate-500">{a.account === "cash" ? "الصندوق" : "البنك"} · {a.notes ?? "—"}</p>
                    </div>
                    {!a.voided && (
                      <button type="button" onClick={() => openAction({ kind: "void", id: a.id })} className={danger}>
                        إلغاء السلفة
                      </button>
                    )}
                  </div>
                ))}
                {advancesQuery.data?.data.advances.length === 0 && <p className="text-sm text-slate-500">لا توجد سلف.</p>}
              </div>
            </section>
          )}
        </div>
      )}

      {action && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="presentation">
          <section
            role="dialog" aria-modal="true" aria-labelledby="payroll-dialog-title"
            onKeyDown={(e) => e.key === "Escape" && !actionPending && setAction(null)}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-5 shadow-xl"
          >
            <h2 id="payroll-dialog-title" className="font-bold">
              {action.kind === "void" ? "إلغاء السلفة" : action.kind === "pay" ? "صرف كشف الرواتب" : "إلغاء كشف الرواتب"}
            </h2>
            {action.kind === "pay" ? (
              <>
                {accountSelect(payment.account, (account) => setPayment({ ...payment, account }))}
                <Field label="تاريخ الصرف">
                  <input type="date" min={`${action.month}-25`} max={today()} value={payment.paid_at} onChange={(e) => setPayment({ ...payment, paid_at: e.target.value })} className={input} />
                </Field>
                <Field label="مرجع التحويل">
                  <input maxLength={120} value={payment.reference} onChange={(e) => setPayment({ ...payment, reference: e.target.value })} className={input} />
                </Field>
              </>
            ) : (
              <Field label={action.kind === "void" ? "سبب إلغاء السلفة" : "السبب (اختياري)"}>
                <input
                  required={action.kind === "void"}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className={input}
                />
              </Field>
            )}
            <div className="flex gap-2">
              <button type="button" autoFocus disabled={actionPending} onClick={() => setAction(null)} className="rounded-lg border px-4 py-2">
                رجوع
              </button>
              <button type="button" disabled={actionPending} onClick={confirmAction} className={primary}>
                {actionPending ? "جارٍ التنفيذ…" : "تأكيد"}
              </button>
            </div>
          </section>
        </div>
      )}

      {printJob && (
        <>
          <section className="print-only hidden p-4">
            <h2>كشف رواتب {printJob.record.month} — {printJob.record.branch.name}</h2>
            <table className="w-full text-right text-sm">
              <thead>
                <tr>{["الموظف", "الراتب", "العمولة", "خصم السلفة", "الصافي"].map((h) => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {printJob.record.lines.map((line) => (
                  <tr key={line.user_id}>
                    <td>{line.name}</td>
                    <td>{money(line.salary)}</td>
                    <td>{money(line.commission)}</td>
                    <td>{money(line.advance_deduction)}</td>
                    <td>{money(line.net)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <style>{`@media print { body * { visibility: hidden; } .print-only, .print-only * { visibility: visible; } .print-only { display:block !important; position:absolute; inset:0; } }`}</style>
        </>
      )}
    </main>
  );
}
