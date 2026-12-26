import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Banknote, Building2, CalendarClock, Coins, Loader2, Plus,
  RotateCcw, X,
} from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useFixedAssetDepreciationPreview, useFixedAssetDepreciationRuns, useFixedAssets, useCancelFixedAssetDepreciation, useCancelFixedAssetDisposal, useCreateFixedAsset, useDisposeFixedAsset, useRecordFixedAssetDepreciation, useVoidFixedAsset } from "@/admin/hooks/useFixedAssets";
import type { FixedAsset, FixedAssetStatus } from "@/admin/services/fixedAssets.service";
import { useAppStore } from "@/shared/store/useAppStore";
import { useBranchContext } from "@/admin/hooks/useBranchContext";
import { todayBusinessDateKey } from "@/shared/utils/date";

const money = (value: number | null | undefined) => (Number(value || 0) / 100).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const moneyLabel = (value: number | null | undefined) => `${money(value)} ر.س`;
const toHalalas = (value: string) => Math.round(Number(value || 0) * 100);
const currentMonth = () => todayBusinessDateKey().slice(0, 7);
const previousMonth = () => {
  const [year, month] = currentMonth().split("-").map(Number);
  return new Date(Date.UTC(year, month - 2, 1)).toISOString().slice(0, 7);
};
const nextMonth = (month: string) => {
  const [year, value] = month.split("-").map(Number);
  return new Date(Date.UTC(year, value, 1)).toISOString().slice(0, 7);
};
const inputClass = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";
const statusLabel: Record<FixedAssetStatus, string> = { active: "شغّال", fully_depreciated: "مُهلك بالكامل", disposed: "مباع / مستبعد", voided: "ملغي" };

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4" onMouseDown={onClose}><section role="dialog" aria-modal="true" aria-label={title} dir="rtl" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl" onMouseDown={(event) => event.stopPropagation()}><div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-extrabold">{title}</h2><button type="button" aria-label="إغلاق" onClick={onClose} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button></div>{children}</section></div>;
}

function CreateAssetDialog({
  branches, initialBranchId, onClose,
}: { branches: { id: number; name: string }[]; initialBranchId?: number; onClose: () => void }) {
  const create = useCreateFixedAsset();
  const [type, setType] = useState<"purchase" | "existing">("purchase");
  const [branchId, setBranchId] = useState(initialBranchId ? String(initialBranchId) : "");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(todayBusinessDateKey());
  const [cost, setCost] = useState("");
  const [vat, setVat] = useState("0.00");
  const [salvage, setSalvage] = useState("0.00");
  const [life, setLife] = useState("60");
  const [opening, setOpening] = useState("0.00");
  const [account, setAccount] = useState<"cash" | "bank">("cash");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const monthly = (toHalalas(cost) - toHalalas(salvage) - (type === "existing" ? toHalalas(opening) : 0)) / Math.max(Number(life) || 1, 1);
  const submit = (event: FormEvent) => {
    event.preventDefault(); setError("");
    if (!branchId || !name.trim() || !date || date > todayBusinessDateKey()) return setError("اختار الفرع وأكمل الاسم والتاريخ؛ التاريخ لا يكون في المستقبل.");
    if (!(Number(cost) > 0) || !Number.isInteger(Number(life)) || Number(life) < 1 || Number(life) > 600) return setError("أدخل تكلفة صحيحة وعمرًا من شهر إلى 600 شهر.");
    if ((type === "existing" && toHalalas(opening) > toHalalas(cost)) || toHalalas(salvage) > toHalalas(cost) - (type === "existing" ? toHalalas(opening) : 0)) return setError("الإهلاك السابق أو قيمة الخردة تتجاوز القيمة الدفترية المتبقية.");
    create.mutate({ branch_id: Number(branchId), name: name.trim(), ...(category.trim() ? { category: category.trim() } : {}), acquisition_type: type, acquired_at: date, cost: toHalalas(cost), ...(type === "purchase" ? { vat: toHalalas(vat), payment_account: account } : { opening_depreciation: toHalalas(opening) }), salvage_value: toHalalas(salvage), useful_life_months: Number(life), ...(reference.trim() ? { reference: reference.trim() } : {}), ...(notes.trim() ? { notes: notes.trim() } : {}) }, { onSuccess: onClose, onError: (cause) => setError(cause.message) });
  };
  return <Dialog title="تسجيل أصل ثابت" onClose={onClose}><form onSubmit={submit} className="space-y-4">
    <fieldset><legend className="mb-2 text-sm font-bold text-slate-700">نوع الأصل</legend><div className="grid grid-cols-2 gap-2"><label className={`cursor-pointer rounded-xl border p-3 text-center text-sm font-bold ${type === "purchase" ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200"}`}><input type="radio" className="sr-only" checked={type === "purchase"} onChange={() => setType("purchase")} />شراء جديد</label><label className={`cursor-pointer rounded-xl border p-3 text-center text-sm font-bold ${type === "existing" ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200"}`}><input type="radio" className="sr-only" checked={type === "existing"} onChange={() => setType("existing")} />أصل قديم مملوك من قبل</label></div></fieldset>
    <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-semibold">الفرع<select required value={branchId} onChange={(event) => setBranchId(event.target.value)} className={inputClass}><option value="">اختار الفرع</option>{branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label><label className="text-sm font-semibold">اسم الأصل<input required maxLength={150} value={name} onChange={(event) => setName(event.target.value)} className={inputClass} /></label><label className="text-sm font-semibold">الفئة (اختياري)<input value={category} onChange={(event) => setCategory(event.target.value)} className={inputClass} placeholder="أجهزة، أثاث..." /></label><label className="text-sm font-semibold">{type === "purchase" ? "تاريخ الشراء" : "تاريخ إدخال الأصل"}<input required type="date" max={todayBusinessDateKey()} value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} /></label><label className="text-sm font-semibold">التكلفة قبل الضريبة (ر.س)<input required type="number" min="0.01" step="0.01" value={cost} onChange={(event) => setCost(event.target.value)} className={inputClass} /></label>{type === "purchase" ? <label className="text-sm font-semibold">ضريبة المدخلات (ر.س)<input type="number" min="0" step="0.01" value={vat} onChange={(event) => setVat(event.target.value)} className={inputClass} /></label> : <label className="text-sm font-semibold">الإهلاك السابق (ر.س)<input type="number" min="0" step="0.01" value={opening} onChange={(event) => setOpening(event.target.value)} className={inputClass} /></label>}<label className="text-sm font-semibold">قيمة الخردة (ر.س)<input type="number" min="0" step="0.01" value={salvage} onChange={(event) => setSalvage(event.target.value)} className={inputClass} /></label><label className="text-sm font-semibold">{type === "existing" ? "العمر المتبقي بالشهور" : "العمر بالشهور"}<input required type="number" min="1" max="600" step="1" value={life} onChange={(event) => setLife(event.target.value)} className={inputClass} /></label>{type === "purchase" && <label className="text-sm font-semibold">الدفع من<select required value={account} onChange={(event) => setAccount(event.target.value as "cash" | "bank")} className={inputClass}><option value="cash">الصندوق</option><option value="bank">البنك</option></select></label>}<label className="text-sm font-semibold">المرجع (اختياري)<input maxLength={100} value={reference} onChange={(event) => setReference(event.target.value)} className={inputClass} /></label><label className="text-sm font-semibold sm:col-span-2">ملاحظات<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} className={inputClass} /></label></div>
    <div className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900">القسط الشهري المتوقع: <strong>{Number.isFinite(monthly) ? moneyLabel(monthly) : "0.00 ر.س"}</strong></div>{error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 font-semibold">إلغاء</button><button type="submit" disabled={create.isPending} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white disabled:opacity-50">{create.isPending ? "جارٍ الحفظ..." : "حفظ الأصل"}</button></div>
  </form></Dialog>;
}

function AssetActionDialog({ asset, action, onClose }: { asset: FixedAsset; action: "void" | "dispose" | "cancel-disposal"; onClose: () => void }) {
  const voidAsset = useVoidFixedAsset();
  const dispose = useDisposeFixedAsset();
  const cancelDisposal = useCancelFixedAssetDisposal();
  const [mode, setMode] = useState<"sale" | "writeoff">("sale");
  const [date, setDate] = useState(todayBusinessDateKey());
  const [proceeds, setProceeds] = useState("0.00");
  const [vat, setVat] = useState("0.00");
  const [account, setAccount] = useState<"cash" | "bank">("cash");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const title = action === "void" ? "إلغاء تسجيل الأصل" : action === "cancel-disposal" ? "إلغاء البيع أو الاستبعاد" : "بيع أو استبعاد الأصل";
  const pending = voidAsset.isPending || dispose.isPending || cancelDisposal.isPending;
  const submit = (event: FormEvent) => {
    event.preventDefault(); setError("");
    if (!reason.trim() && action !== "dispose") return setError("اكتب سبب الإلغاء.");
    const options = { onSuccess: onClose, onError: (cause: Error) => setError(cause.message) };
    if (action === "void") voidAsset.mutate({ id: asset.id, payload: { reason: reason.trim() } }, options);
    else if (action === "cancel-disposal") cancelDisposal.mutate({ id: asset.id, payload: { reason: reason.trim() } }, options);
    else {
      const amount = mode === "sale" ? toHalalas(proceeds) : 0;
      if (date < asset.acquired_at || date > todayBusinessDateKey()) return setError("تاريخ البيع أو الاستبعاد لازم يكون بعد تاريخ الأصل وليس في المستقبل.");
      if (amount > 0 && !account) return setError("اختار الصندوق أو البنك لاستلام المتحصل.");
      dispose.mutate({ id: asset.id, payload: { disposed_at: date, proceeds: amount, vat: mode === "sale" ? toHalalas(vat) : 0, ...(amount > 0 ? { account } : {}), ...(reason.trim() ? { reason: reason.trim() } : {}) } }, options);
    }
  };
  return <Dialog title={title} onClose={onClose}><form onSubmit={submit} className="space-y-4">{action === "dispose" && <><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => setMode("sale")} className={`rounded-xl border p-3 font-bold ${mode === "sale" ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200"}`}>بيع</button><button type="button" onClick={() => setMode("writeoff")} className={`rounded-xl border p-3 font-bold ${mode === "writeoff" ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200"}`}>استبعاد تالف</button></div><label className="block text-sm font-semibold">تاريخ البيع / الاستبعاد<input required type="date" min={asset.acquired_at} max={todayBusinessDateKey()} value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} /></label>{mode === "sale" && <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm font-semibold">سعر البيع قبل الضريبة (ر.س)<input type="number" min="0" step="0.01" value={proceeds} onChange={(event) => setProceeds(event.target.value)} className={inputClass} /></label><label className="text-sm font-semibold">ضريبة المخرجات (ر.س)<input type="number" min="0" step="0.01" value={vat} onChange={(event) => setVat(event.target.value)} className={inputClass} /></label>{Number(proceeds) > 0 && <label className="text-sm font-semibold">استلام المتحصل من<select value={account} onChange={(event) => setAccount(event.target.value as "cash" | "bank")} className={inputClass}><option value="cash">الصندوق</option><option value="bank">البنك</option></select></label>}</div>}</>}{action !== "dispose" && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">الإجراء سينشئ قيدًا عكسيًا حسب قواعد النظام.</p>}<label className="block text-sm font-semibold">السبب{action === "dispose" ? " (اختياري)" : " (مطلوب)"}<textarea required={action !== "dispose"} maxLength={255} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} className={inputClass} /></label>{error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5">رجوع</button><button type="submit" disabled={pending} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white disabled:opacity-50">{pending ? "جارٍ التنفيذ..." : "تأكيد"}</button></div></form></Dialog>;
}

function CancelDepreciationDialog({ id, month, onClose }: { id: number; month: string; onClose: () => void }) {
  const cancel = useCancelFixedAssetDepreciation();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  return <Dialog title={`إلغاء إهلاك ${month}`} onClose={onClose}><form onSubmit={(event) => { event.preventDefault(); setError(""); cancel.mutate({ id, payload: { reason: reason.trim() } }, { onSuccess: onClose, onError: (cause) => setError(cause.message) }); }} className="space-y-4"><label className="block text-sm font-semibold">سبب الإلغاء<textarea required maxLength={255} value={reason} onChange={(event) => setReason(event.target.value)} rows={3} className={inputClass} /></label>{error && <p role="alert" className="text-sm text-rose-700">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2">رجوع</button><button type="submit" disabled={!reason.trim() || cancel.isPending} className="rounded-xl bg-rose-600 px-4 py-2 font-bold text-white disabled:opacity-50">تأكيد الإلغاء</button></div></form></Dialog>;
}

export function FixedAssetsPage() {
  const canPay = useHasPermission("purchases.pay");
  const canViewProfit = useHasPermission("reports.profit");
  const canView = canPay && canViewProfit;
  const canManage = canView;
  const session = useAppStore((state) => state.branchSession);
  const owner = useAppStore((state) => state.adminUser?.role?.is_owner === true);
  const allBranches = owner || !!session?.all_branches || !!session?.is_system_admin;
  const branchId = useBranchContext();
  const branches = allBranches
    ? session?.branches.map((branch) => ({ id: branch.id, name: branch.name })) ?? []
    : session?.working_branch
      ? [{ id: session.working_branch.id, name: session.working_branch.name }]
      : [];
  const defaultBranch = allBranches ? undefined : session?.working_branch?.id;
  const [status, setStatus] = useState<"" | FixedAssetStatus>("");
  const [createOpen, setCreateOpen] = useState(false);
  const [actionTarget, setActionTarget] = useState<{ asset: FixedAsset; action: "void" | "dispose" | "cancel-disposal" } | null>(null);
  const [cancelTarget, setCancelTarget] = useState<{ id: number; month: string } | null>(null);
  const [month, setMonth] = useState(previousMonth());
  const [depreciationError, setDepreciationError] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const assetQuery = useFixedAssets({ ...(branchId ? { branch_id: branchId } : {}), ...(status ? { status } : {}) }, canView);
  const runsQuery = useFixedAssetDepreciationRuns(canView && allBranches);
  const previewQuery = useFixedAssetDepreciationPreview(month, showPreview && canView && allBranches);
  const recordRun = useRecordFixedAssetDepreciation();
  const assets = assetQuery.data?.data.assets ?? [];
  const totals = assetQuery.data?.data.totals;
  const runs = runsQuery.data?.data.runs ?? [];
  const preview = previewQuery.data?.data;
  const lastRecorded = runsQuery.data?.data.depreciated_through ?? assetQuery.data?.data.depreciated_through ?? null;
  const latestRun = runs[0];
  const monthIsPast = month < currentMonth();

  useEffect(() => {
    if (lastRecorded) setMonth(nextMonth(lastRecorded) <= previousMonth() ? nextMonth(lastRecorded) : previousMonth());
  }, [lastRecorded]);
  const totalsCards = useMemo(() => [
    ["إجمالي التكلفة", totals?.cost ?? 0, Coins],
    ["مجمع الإهلاك", totals?.accumulated_depreciation ?? 0, CalendarClock],
    ["القيمة الدفترية", totals?.book_value ?? 0, Banknote],
  ] as const, [totals]);

  if (!canView) return <main dir="rtl" className="p-8"><div role="alert" className="mx-auto max-w-3xl rounded-2xl bg-rose-50 p-5 font-semibold text-rose-800">عرض الأصول الثابتة يتطلب صلاحية المشتريات المالية وتقارير الأرباح.</div></main>;

  return <main dir="rtl" className="space-y-5 p-4 sm:p-6">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-bl from-indigo-700 via-indigo-900 to-slate-950 px-6 py-7 text-white shadow-sm"><div className="flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><Building2 size={28} /></span><div><h1 className="text-2xl font-extrabold">الأصول الثابتة والإهلاك</h1><p className="mt-1 text-sm text-indigo-100">إدارة الأصول ومتابعة الإهلاك والبيع والاستبعاد</p></div></div><Link to="/journal" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 font-bold hover:bg-white/20"><ArrowRight size={18} /> قيود اليومية</Link></header>
    {allBranches && <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-950"><p className="font-semibold">إهلاك الشهر وسجله على مستوى الشركة كلها.</p><span>حساب الأصول يُعرض حسب الفرع المحدد في الشريط العلوي.</span></section>}
    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>قبل تشغيل القيود التلقائية:</strong> سجّل الأصول القديمة وإهلاكها السابق أولًا حتى يدخل رصيدها في القيد الافتتاحي. إذا كانت القيود التلقائية بدأت، فسيُنشأ قيد الأصل القديم وقت تسجيله.</section>
    <section className="grid gap-3 sm:grid-cols-3">{totalsCards.map(([label, value, Icon]) => <article key={label} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-xl font-extrabold">{moneyLabel(value)}</p></div><span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Icon size={20} /></span></article>)}</section>
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-extrabold">سجل الأصول</h2><p className="mt-1 text-sm text-slate-500">{assetQuery.data?.data.depreciated_through ? `الإهلاك مسجّل حتى ${assetQuery.data.data.depreciated_through}` : "لم يُسجّل إهلاك للأصول بعد"}</p></div><div className="flex items-center gap-2"><label className="sr-only" htmlFor="fixed-asset-status">حالة الأصل</label><select id="fixed-asset-status" value={status} onChange={(event) => setStatus(event.target.value as "" | FixedAssetStatus)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">كل الحالات</option><option value="active">شغّال</option><option value="fully_depreciated">مُهلك بالكامل</option><option value="disposed">مباع أو مستبعد</option><option value="voided">ملغي</option></select><button type="button" disabled={!canManage || !branches.length} onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Plus size={17} /> إضافة أصل</button></div></div>
      {assetQuery.isError && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">تعذر تحميل الأصول: {assetQuery.error.message}</p>}{assetQuery.isLoading ? <div className="flex justify-center py-14"><Loader2 className="animate-spin text-indigo-600" /></div> : <div className="mt-4 overflow-x-auto rounded-xl border border-slate-100"><table className="w-full min-w-[1050px] text-right text-sm"><thead className="bg-slate-50 text-slate-600"><tr>{["الأصل", "الفرع", "النوع", "تاريخ الشراء", "التكلفة", "مجمع الإهلاك", "القيمة الدفترية", "الحالة", "الإجراء"].map((title) => <th key={title} className="px-3 py-3 font-bold">{title}</th>)}</tr></thead><tbody>{assets.map((asset) => <tr key={asset.id} className="border-t border-slate-100 hover:bg-slate-50"><td className="px-3 py-3"><strong>{asset.name}</strong>{asset.category && <small className="mt-0.5 block text-slate-500">{asset.category}</small>}</td><td className="px-3 py-3">{asset.branch.name}</td><td className="px-3 py-3">{asset.acquisition_type === "purchase" ? "شراء جديد" : "أصل سابق"}</td><td className="px-3 py-3">{asset.acquired_at}</td><td className="px-3 py-3">{moneyLabel(asset.cost)}</td><td className="px-3 py-3">{moneyLabel(asset.accumulated_depreciation)}</td><td className="px-3 py-3 font-bold">{moneyLabel(asset.book_value)}</td><td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${asset.status === "active" ? "bg-emerald-50 text-emerald-700" : asset.status === "fully_depreciated" ? "bg-indigo-50 text-indigo-700" : asset.status === "disposed" ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-600"}`}>{statusLabel[asset.status]}</span>{asset.disposal && <small className="mt-1 block text-slate-500">الربح / الخسارة: {moneyLabel(asset.disposal.gain_loss)}</small>}</td><td className="px-3 py-3"><div className="flex flex-wrap gap-1.5">{(asset.status === "active" || asset.status === "fully_depreciated") && <button type="button" disabled={!canManage} onClick={() => setActionTarget({ asset, action: "dispose" })} className="rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 disabled:opacity-50">بيع / استبعاد</button>}{asset.status === "disposed" && <button type="button" disabled={!canManage} onClick={() => setActionTarget({ asset, action: "cancel-disposal" })} className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800 disabled:opacity-50">إلغاء البيع</button>}{asset.status === "active" && asset.accumulated_depreciation === 0 && <button type="button" disabled={!canManage} onClick={() => setActionTarget({ asset, action: "void" })} className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 disabled:opacity-50">إلغاء التسجيل</button>}{asset.status === "voided" && <span className="text-xs text-slate-400">—</span>}</div></td></tr>)}{assets.length === 0 && <tr><td colSpan={9} className="p-12 text-center text-slate-500">لا توجد أصول بهذه الحالة.</td></tr>}</tbody></table></div>}</section>
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-extrabold">إهلاك الشهر</h2><p className="mt-1 text-sm text-slate-500">اختر شهرًا انتهى، اعرض المعاينة، ثم سجّل الإهلاك على مستوى كل فرع.</p></div><label className="text-sm font-semibold">الشهر<input type="month" value={month} max={previousMonth()} onChange={(event) => { setMonth(event.target.value); setShowPreview(false); setDepreciationError(""); }} className="mr-2 rounded-xl border border-slate-200 px-3 py-2.5" /></label></div>{!allBranches ? <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">معاينة وتسجيل الإهلاك متاحان للمالك أو مستخدم كل الفروع.</p> : <><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => { setShowPreview(true); setDepreciationError(""); }} disabled={!month || !monthIsPast || previewQuery.isFetching} className="rounded-xl border border-indigo-200 px-4 py-2.5 font-bold text-indigo-700 disabled:opacity-50">{previewQuery.isFetching ? "جارٍ التحميل..." : "معاينة الإهلاك"}</button>{preview && <button type="button" disabled={!preview.lines.length || recordRun.isPending || !monthIsPast} onClick={() => { if (window.confirm(`تسجيل إهلاك شهر ${month} بإجمالي ${moneyLabel(preview.total)}؟`)) recordRun.mutate(month, { onSuccess: () => { setShowPreview(false); setDepreciationError(""); }, onError: (cause) => setDepreciationError(cause.message) }); }} className="rounded-xl bg-indigo-600 px-4 py-2.5 font-bold text-white disabled:opacity-50">{recordRun.isPending ? "جارٍ التسجيل..." : "سجّل إهلاك الشهر"}</button>}</div>{previewQuery.isError && <p role="alert" className="mt-3 text-sm text-rose-700">تعذر تحميل المعاينة: {previewQuery.error.message}</p>}{depreciationError && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{depreciationError}</p>}{preview && <div className="mt-4 space-y-3"><div className="flex flex-wrap items-center justify-between rounded-xl bg-indigo-50 p-4"><span className="font-bold">إجمالي الإهلاك — {preview.month}</span><strong className="text-lg">{moneyLabel(preview.total)}</strong></div>{preview.lines.some((line) => line.amount > line.monthly) && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">يشمل الإهلاك شهورًا سابقة لم تُسجّل.</p>}<div className="overflow-x-auto"><table className="w-full min-w-[500px] text-right text-sm"><thead className="bg-slate-50"><tr><th className="px-3 py-2">الأصل</th><th className="px-3 py-2">الفرع</th><th className="px-3 py-2">القسط الشهري</th><th className="px-3 py-2">المبلغ المسجل</th></tr></thead><tbody>{preview.lines.map((line) => <tr key={line.fixed_asset_id} className="border-t"><td className="px-3 py-2 font-semibold">{line.name}</td><td className="px-3 py-2">{branches.find((branch) => branch.id === line.branch_id)?.name ?? `#${line.branch_id}`}</td><td className="px-3 py-2">{moneyLabel(line.monthly)}</td><td className="px-3 py-2 font-bold">{moneyLabel(line.amount)}</td></tr>)}</tbody></table></div></div>}</>}</section>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-100 p-4"><h2 className="font-extrabold">سجل الإهلاك</h2><p className="mt-1 text-sm text-slate-500">{runsQuery.data?.data.depreciated_through ? `الإهلاك مسجّل حتى ${runsQuery.data.data.depreciated_through}` : "لا توجد فترات إهلاك مسجلة."}</p></div>{!allBranches ? <p className="p-5 text-sm text-amber-800">سجل الإهلاك متاح للمالك أو مستخدم كل الفروع.</p> : runsQuery.isLoading ? <div className="flex justify-center p-10"><Loader2 className="animate-spin text-indigo-600" /></div> : runsQuery.isError ? <p role="alert" className="p-5 text-sm text-rose-700">تعذر تحميل سجل الإهلاك: {runsQuery.error.message}</p> : runs.length ? <div className="divide-y divide-slate-100">{runs.map((run) => { const canCancel = canManage && latestRun?.id === run.id && run.status === "recorded"; return <article key={run.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><div className="flex items-center gap-2"><strong>إهلاك {run.month}</strong><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${run.status === "recorded" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{run.status === "recorded" ? "مسجل" : "ملغي"}</span></div><p className="mt-1 text-sm text-slate-500">{run.lines.length} أصل · حتى {run.period_to}{run.cancel_reason ? ` · سبب الإلغاء: ${run.cancel_reason}` : ""}</p></div><div className="flex items-center gap-3"><strong>{moneyLabel(run.total)}</strong>{canCancel && <button type="button" onClick={() => setCancelTarget({ id: run.id, month: run.month })} className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-sm font-bold text-rose-700"><RotateCcw size={15} /> إلغاء الإهلاك</button>}</div></article>; })}</div> : <p className="p-10 text-center text-slate-500">لا توجد فترات إهلاك مسجلة.</p>}</section>
    {createOpen && <CreateAssetDialog branches={branches} initialBranchId={defaultBranch} onClose={() => setCreateOpen(false)} />}{actionTarget && <AssetActionDialog asset={actionTarget.asset} action={actionTarget.action} onClose={() => setActionTarget(null)} />}{cancelTarget && <CancelDepreciationDialog id={cancelTarget.id} month={cancelTarget.month} onClose={() => setCancelTarget(null)} />}
  </main>;
}
