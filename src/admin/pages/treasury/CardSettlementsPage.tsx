import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CreditCard, Loader2, Plus, RotateCcw, X } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useAdminBranches } from "@/admin/hooks/useBranches";
import { useBranchContext, useBranchContextKey } from "@/admin/hooks/useBranchContext";
import { useCardSettlements, useCreateCardSettlement, useVoidCardSettlement } from "@/admin/hooks/useTreasury";
import type { CardNetwork, CardSettlement } from "@/admin/services/treasury.service";
import { useAppStore } from "@/shared/store/useAppStore";
import { todayBusinessDateKey } from "@/shared/utils/date";

const money = (halalas: number) => (Number(halalas || 0) / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const inputAmount = (halalas: number) => (Number(halalas || 0) / 100).toFixed(2);

function SettlementForm({
  balances,
  branchOptions,
  branchId,
  onClose,
}: {
  balances: { branch_id: number; name: string; mada: number; card: number }[];
  branchOptions: { id: number; name: string }[];
  branchId?: number;
  onClose: () => void;
}) {
  const session = useAppStore((state) => state.branchSession);
  const allBranches = !!session?.all_branches || !!session?.is_system_admin;
  const workingBranchId = session?.working_branch?.id;
  const create = useCreateCardSettlement();
  const defaultBranch = branchId ?? workingBranchId ?? balances[0]?.branch_id;
  const [branch, setBranch] = useState(defaultBranch ? String(defaultBranch) : "");
  const [network, setNetwork] = useState<CardNetwork>("mada");
  const initialBalance = balances.find((item) => String(item.branch_id) === String(defaultBranch));
  const [gross, setGross] = useState(inputAmount(initialBalance?.mada ?? 0));
  const [fee, setFee] = useState("0.00");
  const [feeTax, setFeeTax] = useState("0.00");
  const [settleDate, setSettleDate] = useState(todayBusinessDateKey());
  const [reference, setReference] = useState("");
  const [formError, setFormError] = useState("");
  const handleBranch = (value: string) => {
    setBranch(value);
    const balance = balances.find((item) => String(item.branch_id) === value);
    setGross(inputAmount(network === "mada" ? balance?.mada ?? 0 : balance?.card ?? 0));
  };
  const handleNetwork = (value: CardNetwork) => {
    setNetwork(value);
    const balance = balances.find((item) => String(item.branch_id) === branch);
    setGross(inputAmount(value === "mada" ? balance?.mada ?? 0 : balance?.card ?? 0));
  };
  const onFeeChange = (value: string) => {
    setFee(value);
    const amount = Number(value);
    setFeeTax(Number.isFinite(amount) ? (Math.round(amount * 100 * 0.15) / 100).toFixed(2) : "0.00");
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    const selectedBranch = Number(branch);
    const grossHalalas = Math.round(Number(gross) * 100);
    const feeHalalas = Math.round(Number(fee || 0) * 100);
    const taxHalalas = Math.round(Number(feeTax || 0) * 100);
    if (!selectedBranch || !Number.isFinite(grossHalalas) || grossHalalas < 1 || !settleDate || settleDate > todayBusinessDateKey()) {
      setFormError("تحقق من الفرع والتاريخ والإجمالي؛ التاريخ لا يمكن أن يكون في المستقبل.");
      return;
    }
    create.mutate({
      branch_id: selectedBranch,
      network,
      settle_date: settleDate,
      gross: grossHalalas,
      fee: feeHalalas,
      fee_tax: taxHalalas,
      reference: reference.trim() || undefined,
    }, { onSuccess: onClose, onError: (error) => setFormError(error instanceof Error ? error.message : "تعذر تسجيل التسوية.") });
  };
  const net = Number(gross || 0) - Number(fee || 0) - Number(feeTax || 0);
  const branches = allBranches ? branchOptions : branchOptions.filter((item) => item.id === workingBranchId);

  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/45 p-4" onMouseDown={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="card-settlement-form-title" dir="rtl" className="my-auto w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
      <header className="mb-5 flex items-center justify-between"><div><h2 id="card-settlement-form-title" className="text-xl font-bold text-slate-900">تسجيل تسوية شبكة</h2><p className="mt-1 text-sm text-slate-500">أدخل بيانات الإيداع من كشف البنك</p></div><button type="button" onClick={onClose} aria-label="إغلاق" className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button></header>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {allBranches && <label className="text-sm font-semibold text-slate-700">الفرع<select required value={branch} onChange={(event) => handleBranch(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3">{branches.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
        <label className="text-sm font-semibold text-slate-700">الشبكة<select value={network} onChange={(event) => handleNetwork(event.target.value as CardNetwork)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3"><option value="mada">مدى</option><option value="card">فيزا / ماستركارد</option></select></label>
        <label className="text-sm font-semibold text-slate-700">تاريخ الإيداع<input type="date" max={todayBusinessDateKey()} required value={settleDate} onChange={(event) => setSettleDate(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>
        <label className="text-sm font-semibold text-slate-700">الإجمالي (ر.س)<input type="number" min="0.01" step="0.01" required value={gross} onChange={(event) => setGross(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>
        <label className="text-sm font-semibold text-slate-700">العمولة (ر.س)<input type="number" min="0" step="0.01" value={fee} onChange={(event) => onFeeChange(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>
        <label className="text-sm font-semibold text-slate-700">ضريبة العمولة (ر.س)<input type="number" min="0" step="0.01" value={feeTax} onChange={(event) => setFeeTax(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2">رقم الإيداع أو التسوية (اختياري)<input maxLength={100} value={reference} onChange={(event) => setReference(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-3" /></label>
        <div className="rounded-2xl bg-indigo-50 px-4 py-3 text-indigo-950 sm:col-span-2"><div className="flex justify-between text-sm"><span>صافي البنك</span><strong>{Number.isFinite(net) ? net.toFixed(2) : "0.00"} ر.س</strong></div></div>
        {formError && <p role="alert" className="text-sm font-medium text-rose-700 sm:col-span-2">{formError}</p>}
        <div className="flex justify-end gap-2 pt-1 sm:col-span-2"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 font-semibold text-slate-700">رجوع</button><button type="submit" disabled={create.isPending} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white hover:bg-indigo-700 disabled:opacity-60">{create.isPending && <Loader2 size={16} className="animate-spin" />}تسجيل التسوية</button></div>
      </form>
    </section>
  </div>;
}

function VoidDialog({ settlement, onClose }: { settlement: CardSettlement; onClose: () => void }) {
  const cancel = useVoidCardSettlement();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4" onMouseDown={onClose}><section role="dialog" aria-modal="true" dir="rtl" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onMouseDown={(event) => event.stopPropagation()}><h2 className="text-lg font-bold">إلغاء التسوية</h2><p className="mt-1 text-sm text-slate-500">سيُنشأ قيد عكسي وتبقى التسوية في السجل بحالة ملغاة.</p><label className="mt-5 block text-sm font-semibold">سبب الإلغاء<textarea autoFocus required maxLength={500} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-3" /></label>{error && <p role="alert" className="mt-2 text-sm text-rose-700">{error}</p>}<div className="mt-5 flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2">رجوع</button><button type="button" disabled={!reason.trim() || cancel.isPending} onClick={() => cancel.mutate({ id: settlement.id, payload: { reason: reason.trim() } }, { onSuccess: onClose, onError: (e) => setError(e instanceof Error ? e.message : "تعذر إلغاء التسوية.") })} className="rounded-xl bg-rose-600 px-4 py-2 font-semibold text-white disabled:opacity-50">تأكيد الإلغاء</button></div></section></div>;
}

export function CardSettlementsPage() {
  const canPay = useHasPermission("purchases.pay");
  const canProfit = useHasPermission("reports.profit");
  const allowed = canPay && canProfit;
  const branchId = useBranchContext();
  const branchKey = useBranchContextKey();
  const session = useAppStore((state) => state.branchSession);
  const allBranches = !!session?.all_branches || !!session?.is_system_admin;
  const { data: branchesData } = useAdminBranches();
  const branches = branchesData?.data.branches ?? [];
  const [network, setNetwork] = useState<"" | CardNetwork>("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [voidTarget, setVoidTarget] = useState<CardSettlement | null>(null);
  const params = useMemo(() => ({ ...(branchId ? { branch_id: branchId } : {}), ...(network ? { network } : {}), ...(from ? { from } : {}), ...(to ? { to } : {}) }), [branchId, network, from, to]);
  const query = useCardSettlements(params, allowed && (!allBranches || branches.length > 0), branchKey);
  const response = query.data?.data;
  const canCreate = allowed && (!allBranches || !!branchId);

  if (!allowed) return <main dir="rtl" className="p-8"><div role="alert" className="mx-auto max-w-3xl rounded-2xl bg-rose-50 p-5 font-semibold text-rose-800">لا تملك الصلاحيات المطلوبة لعرض تسويات البطاقات.</div></main>;

  return <main dir="rtl" className="min-h-full space-y-6 bg-slate-50 p-4 sm:p-6">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-l from-indigo-700 via-indigo-800 to-slate-950 p-6 text-white shadow-sm"><div className="flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><CreditCard size={28} /></span><div><h1 className="text-2xl font-extrabold">تسوية مدى والبطاقات</h1><p className="mt-1 text-sm text-indigo-100">مطابقة إيداعات الشبكات مع كشف البنك</p></div></div><Link to="/treasury" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 font-semibold hover:bg-white/20"><ArrowRight size={17} />الخزينة</Link></header>
    <section className="grid gap-4 sm:grid-cols-2"><BalanceCard title="مدى تحت التسوية" amount={response?.totals.mada ?? 0} icon="mada" /><BalanceCard title="فيزا / ماستركارد تحت التسوية" amount={response?.totals.card ?? 0} icon="card" /></section>
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex flex-wrap items-end justify-between gap-4"><div className="flex flex-wrap gap-3"><label className="text-sm font-semibold text-slate-700">الشبكة<select value={network} onChange={(event) => setNetwork(event.target.value as "" | CardNetwork)} className="mt-1 block min-w-48 rounded-xl border border-slate-200 px-3 py-2.5"><option value="">كل الشبكات</option><option value="mada">مدى</option><option value="card">فيزا / ماستركارد</option></select></label><label className="text-sm font-semibold text-slate-700">من<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="mt-1 block rounded-xl border border-slate-200 px-3 py-2.5" /></label><label className="text-sm font-semibold text-slate-700">إلى<input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="mt-1 block rounded-xl border border-slate-200 px-3 py-2.5" /></label></div><button type="button" disabled={!canCreate} onClick={() => setFormOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"><Plus size={18} />تسجيل تسوية</button></div>{allBranches && !branchId && <p className="mt-3 text-sm text-slate-500">اختر فرعًا من محدد الفروع أعلى الصفحة لتسجيل تسوية. الأرصدة المعروضة مجمعة لكل الفروع.</p>}</section>
    {query.isError && <div role="alert" className="rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">تعذر تحميل بيانات التسويات. راجع الصلاحيات والاتصال بالخادم.</div>}
    {query.isLoading ? <div role="status" className="flex justify-center rounded-2xl bg-white p-16"><Loader2 className="animate-spin text-indigo-600" /></div> : <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 px-5 py-4"><h2 className="font-bold text-slate-900">سجل التسويات</h2><p className="mt-1 text-sm text-slate-500">الأحدث أولًا، وتشمل القائمة التسويات الملغاة</p></div><div className="overflow-x-auto"><table className="w-full min-w-[950px] text-right text-sm"><thead className="bg-slate-50 text-slate-600"><tr>{["الفرع", "الشبكة", "تاريخ الإيداع", "الإجمالي", "العمولة", "ضريبة العمولة", "الصافي للبنك", "المرجع", "الحالة", "الإجراء"].map((title) => <th key={title} className="px-4 py-3 font-semibold">{title}</th>)}</tr></thead><tbody>{(response?.settlements ?? []).map((item) => <SettlementRow key={item.id} settlement={item} onVoid={() => setVoidTarget(item)} />)}</tbody></table>{!query.isError && !response?.settlements.length && <p className="p-12 text-center text-slate-500">لا توجد تسويات في الفترة المحددة.</p>}</div></section>}
    {response?.balances && response.balances.length > 1 && <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="mb-3 font-bold">الأرصدة حسب الفرع</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{response.balances.map((item) => <article key={item.branch_id} className="rounded-xl bg-slate-50 p-4"><h3 className="font-bold">{item.name}</h3><p className="mt-2 text-sm">مدى: <b>{money(item.mada)} ر.س</b></p><p className="mt-1 text-sm">فيزا / ماستركارد: <b>{money(item.card)} ر.س</b></p></article>)}</div></section>}
    {formOpen && <SettlementForm balances={response?.balances ?? []} branchOptions={branches.map((item) => ({ id: item.id, name: item.name }))} branchId={branchId} onClose={() => setFormOpen(false)} />}
    {voidTarget && <VoidDialog settlement={voidTarget} onClose={() => setVoidTarget(null)} />}
  </main>;
}

function BalanceCard({ title, amount, icon }: { title: string; amount: number; icon: string }) {
  return <article className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div><p className="text-sm font-semibold text-slate-500">{title}</p><p className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900">{money(amount)} <span className="text-sm font-semibold text-slate-500">ر.س</span></p></div><span className="rounded-2xl bg-indigo-50 p-3 text-indigo-700"><CreditCard size={22} aria-label={icon} /></span></article>;
}

function SettlementRow({ settlement, onVoid }: { settlement: CardSettlement; onVoid: () => void }) {
  return <tr className="border-t border-slate-100 hover:bg-slate-50"><td className="px-4 py-3">{settlement.branch?.name ?? `فرع ${settlement.branch_id}`}</td><td className="px-4 py-3 font-semibold">{settlement.network_label}</td><td className="px-4 py-3 tabular-nums">{settlement.settle_date}</td><td className="px-4 py-3 tabular-nums">{money(settlement.gross)}</td><td className="px-4 py-3 tabular-nums">{money(settlement.fee)}</td><td className="px-4 py-3 tabular-nums">{money(settlement.fee_tax)}</td><td className="px-4 py-3 font-bold tabular-nums">{money(settlement.net_to_bank)}</td><td className="px-4 py-3">{settlement.reference || "—"}</td><td className="px-4 py-3">{settlement.voided ? <span title={settlement.void_reason ?? undefined} className="rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700">ملغاة</span> : <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">مسواة</span>}</td><td className="px-4 py-3">{!settlement.voided && <button type="button" onClick={onVoid} className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 font-semibold text-rose-700 hover:bg-rose-100"><RotateCcw size={15} />إلغاء</button>}</td></tr>;
}
