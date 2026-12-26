import { useState, type FormEvent } from "react";
import { Loader2, X } from "lucide-react";
import { useUpdateAccount } from "@/admin/hooks/useJournal";
import type { AccountType, LedgerAccount } from "@/admin/services/journal.service";

const TYPE_OPTIONS: Array<{ value: AccountType; label: string }> = [
  { value: "asset", label: "أصول" },
  { value: "liability", label: "خصوم" },
  { value: "equity", label: "حقوق ملكية" },
  { value: "revenue", label: "إيرادات" },
  { value: "expense", label: "مصروفات" },
];

export function EditAccountDialog({ account, accounts, onClose }: { account: LedgerAccount; accounts: LedgerAccount[]; onClose: () => void }) {
  const updateAccount = useUpdateAccount();
  const [code, setCode] = useState(account.code);
  const [name, setName] = useState(account.name);
  const [type, setType] = useState<AccountType>(account.type);
  const [parentCode, setParentCode] = useState(account.parent_code ?? "");
  const [treasury, setTreasury] = useState(account.treasury ?? "");
  const [role, setRole] = useState(account.role ?? "");
  const [active, setActive] = useState(account.active);
  const isSystem = account.is_system;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!code.trim() || !name.trim()) return;
    updateAccount.mutate({
      id: account.id,
      payload: {
        code: code.trim(),
        name: name.trim(),
        ...(isSystem ? {} : {
          type,
          parent_code: parentCode.trim(),
          treasury: treasury.trim() || null,
          role: role.trim() || null,
          active,
        }),
      },
    }, { onSuccess: onClose });
  };

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]" onMouseDown={(event) => event.target === event.currentTarget && !updateAccount.isPending && onClose()}>
    <section role="dialog" aria-modal="true" aria-labelledby="edit-account-title" className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl" dir="rtl">
      <header className="flex items-start justify-between border-b border-slate-100 px-5 py-4"><div><h2 id="edit-account-title" className="text-lg font-bold text-slate-900">تعديل الحساب</h2><p className="mt-1 text-sm text-slate-500">{account.code} — {account.name}</p></div><button type="button" disabled={updateAccount.isPending} onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button></header>
      <form onSubmit={submit} className="space-y-4 p-5">
        {isSystem && <p className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900">هذا حساب نظامي. يمكن تعديل الرمز والاسم فقط؛ خصائص الدور والنوع والخزينة محمية.</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">رمز الحساب<input required value={code} onChange={(event) => setCode(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
          <label className="text-sm font-semibold text-slate-700">اسم الحساب<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
          <label className="text-sm font-semibold text-slate-700">نوع الحساب<select disabled={isSystem} value={type} onChange={(event) => setType(event.target.value as AccountType)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 disabled:bg-slate-100">{TYPE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
          <label className="text-sm font-semibold text-slate-700">الحساب الرئيسي<select disabled={isSystem} value={parentCode} onChange={(event) => setParentCode(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 disabled:bg-slate-100"><option value="">بدون</option>{accounts.filter((item) => item.group && item.id !== account.id).map((item) => <option key={item.id} value={item.code}>{item.code} — {item.name}</option>)}</select></label>
          <label className="text-sm font-semibold text-slate-700">دور الحساب<input disabled={isSystem} value={role} onChange={(event) => setRole(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 disabled:bg-slate-100" /></label>
          <label className="text-sm font-semibold text-slate-700">الخزينة<input disabled={isSystem} value={treasury} onChange={(event) => setTreasury(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 disabled:bg-slate-100" /></label>
        </div>
        {!isSystem && <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />الحساب نشط</label>}
        {updateAccount.isError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">تعذر حفظ الحساب: {updateAccount.error.message}</p>}
        <footer className="flex justify-start gap-2 border-t border-slate-100 pt-4"><button type="submit" disabled={updateAccount.isPending || !code.trim() || !name.trim()} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white disabled:opacity-50">{updateAccount.isPending && <Loader2 className="h-4 w-4 animate-spin" />}حفظ التعديلات</button><button type="button" disabled={updateAccount.isPending} onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 font-semibold text-slate-700">إلغاء</button></footer>
      </form>
    </section>
  </div>;
}
