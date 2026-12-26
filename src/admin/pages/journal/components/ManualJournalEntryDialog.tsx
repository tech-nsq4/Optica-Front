import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import { useCreateJournalEntry } from "@/admin/hooks/useJournal";
import { useAppStore } from "@/shared/store/useAppStore";
import { todayBusinessDateKey } from "@/shared/utils/date";
import type {
  JournalTemplate,
  LedgerAccount,
} from "@/admin/services/journal.service";
import { JournalTemplatesDialog } from "./JournalTemplatesDialog";

type EntryLineDraft = {
  account_id: string;
  debit: string;
  credit: string;
  description: string;
};

const EMPTY_LINE: EntryLineDraft = {
  account_id: "",
  debit: "",
  credit: "",
  description: "",
};
const moneyHalalas = (value: string) => Math.round((Number(value) || 0) * 100);

export function ManualJournalEntryDialog({
  accounts,
  onClose,
}: {
  accounts: LedgerAccount[];
  onClose: () => void;
}) {
  const canManage = useHasPermission("journal.manage");
  const createEntry = useCreateJournalEntry();
  const branchSession = useAppStore((state) => state.branchSession);
  const selectedBranchId = useAppStore((state) => state.selectedBranchId);
  const defaultBranchId =
    selectedBranchId ?? branchSession?.working_branch?.id ?? null;
  const [branchId, setBranchId] = useState(
    defaultBranchId ? String(defaultBranchId) : "",
  );
  const [entryDate, setEntryDate] = useState(todayBusinessDateKey());
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<EntryLineDraft[]>([
    { ...EMPTY_LINE },
    { ...EMPTY_LINE },
  ]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [saveTemplate, setSaveTemplate] = useState(false);
  const [localError, setLocalError] = useState("");
  const debitRefs = useRef<Array<HTMLInputElement | null>>([]);
  const creditRefs = useRef<Array<HTMLInputElement | null>>([]);
  const activeLeafAccounts = accounts.filter(
    (account) => account.active && !account.group,
  );
  const branchOptions = branchSession?.branches ?? [];
  const restricted =
    !!branchSession &&
    !branchSession.all_branches &&
    !branchSession.is_system_admin;
  const debitTotal = lines.reduce(
    (sum, line) => sum + moneyHalalas(line.debit),
    0,
  );
  const creditTotal = lines.reduce(
    (sum, line) => sum + moneyHalalas(line.credit),
    0,
  );
  const lineInvalid = lines.some((line) => {
    const debit = Number(line.debit || 0);
    const credit = Number(line.credit || 0);
    return (
      (!!line.debit && (!Number.isFinite(debit) || debit < 0)) ||
      (!!line.credit && (!Number.isFinite(credit) || credit < 0)) ||
      (debit > 0 && credit > 0)
    );
  });
  const readyLines = lines.filter(
    (line) =>
      line.account_id &&
      (moneyHalalas(line.debit) > 0 || moneyHalalas(line.credit) > 0),
  );
  const canSubmit =
    canManage &&
    !!branchId &&
    !!entryDate &&
    !!notes.trim() &&
    readyLines.length >= 2 &&
    !lineInvalid &&
    debitTotal === creditTotal &&
    debitTotal > 0 &&
    !createEntry.isPending;

  const applyTemplate = (template: JournalTemplate) => {
    setNotes(template.notes ?? "");
    setLines(
      template.lines.map((line) => ({
        account_id: String(line.account_id),
        debit:
          line.side === "debit" && line.amount != null
            ? String(line.amount / 100)
            : "",
        credit:
          line.side === "credit" && line.amount != null
            ? String(line.amount / 100)
            : "",
        description: line.description ?? "",
      })),
    );
    setShowTemplates(false);
    const firstEmptyAmount = template.lines.findIndex((line) => line.amount == null);
    if (firstEmptyAmount >= 0) {
      window.setTimeout(() => {
        const line = template.lines[firstEmptyAmount];
        if (line.side === "debit") debitRefs.current[firstEmptyAmount]?.focus();
        else creditRefs.current[firstEmptyAmount]?.focus();
      }, 0);
    }
    setLocalError(
      template.lines.some((line) => !line.is_active)
        ? "القالب يحتوي حسابًا غير نشط أو غير فرعي. عدّل الحساب قبل حفظ القيد."
        : "",
    );
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setLocalError("");
    if (!branchId) return setLocalError("اختر الفرع الذي سيسجل عليه القيد.");
    if (!notes.trim()) return setLocalError("اكتب بيان القيد.");
    if (readyLines.length < 2)
      return setLocalError("أضف سطرين على الأقل بحساب ومبلغ.");
    if (
      lineInvalid ||
      readyLines.some(
        (line) =>
          !activeLeafAccounts.some(
            (account) => account.id === Number(line.account_id),
          ),
      )
    ) {
      return setLocalError(
        "تأكد من اختيار حساب فرعي نشط ومبلغ صحيح لجهة واحدة فقط في كل سطر.",
      );
    }
    if (debitTotal !== creditTotal)
      return setLocalError(
        "القيد غير متزن: إجمالي المدين لازم يساوي إجمالي الدائن.",
      );
    createEntry.mutate(
      {
        branch_id: Number(branchId),
        entry_date: entryDate,
        notes: notes.trim(),
        lines: readyLines.map((line) => ({
          account_id: Number(line.account_id),
          debit: moneyHalalas(line.debit),
          credit: moneyHalalas(line.credit),
          description: line.description.trim() || null,
        })),
      },
      { onSuccess: onClose },
    );
  };

  if (!canManage) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 md:p-6"
        onMouseDown={(event) =>
          event.target === event.currentTarget &&
          !createEntry.isPending &&
          onClose()
        }
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="manual-journal-title"
          className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          dir="rtl"
        >
          <header className="flex items-start justify-between border-b border-slate-100 px-5 py-4 md:px-6">
            <div>
              <h2
                id="manual-journal-title"
                className="text-xl font-bold text-slate-900"
              >
                قيد يومية يدوي
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                أدخل السطور متوازنة؛ القيم تُرسل بالهللة.
              </p>
            </div>
            <button
              type="button"
              aria-label="إغلاق"
              disabled={createEntry.isPending}
              onClick={onClose}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="space-y-4 overflow-y-auto p-5 md:p-6">
              <div className="grid gap-3 md:grid-cols-3">
                <label className="text-sm font-semibold text-slate-700">
                  الفرع
                  <select
                    disabled={restricted}
                    value={branchId}
                    onChange={(event) => setBranchId(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 disabled:bg-slate-50"
                  >
                    {!branchId && <option value="">اختر الفرع</option>}
                    {branchOptions.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  تاريخ القيد
                  <input
                    type="date"
                    value={entryDate}
                    onChange={(event) => setEntryDate(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  بيان القيد
                  <input
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    maxLength={1000}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-bold text-slate-900">سطور القيد</h3>
                <button
                  type="button"
                  onClick={() => setShowTemplates(true)}
                  className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700"
                >
                  من قالب
                </button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[900px] text-right text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="p-3">الحساب</th>
                      <th className="p-3">مدين (ر.س)</th>
                      <th className="p-3">دائن (ر.س)</th>
                      <th className="p-3">البيان</th>
                      <th className="p-3">إجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((line, index) => (
                      <tr key={index} className="border-t border-slate-100">
                        <td className="p-2">
                          <select
                            value={line.account_id}
                            onChange={(event) =>
                              setLines((current) =>
                                current.map((item, i) =>
                                  i === index
                                    ? {
                                        ...item,
                                        account_id: event.target.value,
                                      }
                                    : item,
                                ),
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 px-2 py-2"
                          >
                            <option value="">اختر حسابًا</option>
                            {accounts
                              .filter(
                                (account) =>
                                  (account.active && !account.group) ||
                                  account.id === Number(line.account_id),
                              )
                              .map((account) => (
                                <option
                                  key={account.id}
                                  value={account.id}
                                  disabled={!account.active || account.group}
                                >
                                  {account.code} — {account.name}
                                  {!account.active || account.group
                                    ? " (غير متاح)"
                                    : ""}
                                </option>
                              ))}
                          </select>
                        </td>
                        <td className="p-2">
                          <input
                            ref={(node) => {
                              debitRefs.current[index] = node;
                            }}
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.debit}
                            onChange={(event) =>
                              setLines((current) =>
                                current.map((item, i) =>
                                  i === index
                                    ? {
                                        ...item,
                                        debit: event.target.value,
                                        credit: event.target.value
                                          ? ""
                                          : item.credit,
                                      }
                                    : item,
                                ),
                              )
                            }
                            className="w-36 rounded-lg border border-slate-200 px-3 py-2"
                            dir="ltr"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            ref={(node) => {
                              creditRefs.current[index] = node;
                            }}
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.credit}
                            onChange={(event) =>
                              setLines((current) =>
                                current.map((item, i) =>
                                  i === index
                                    ? {
                                        ...item,
                                        credit: event.target.value,
                                        debit: event.target.value
                                          ? ""
                                          : item.debit,
                                      }
                                    : item,
                                ),
                              )
                            }
                            className="w-36 rounded-lg border border-slate-200 px-3 py-2"
                            dir="ltr"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            value={line.description}
                            onChange={(event) =>
                              setLines((current) =>
                                current.map((item, i) =>
                                  i === index
                                    ? {
                                        ...item,
                                        description: event.target.value,
                                      }
                                    : item,
                                ),
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2"
                          />
                        </td>
                        <td className="p-2">
                          <button
                            type="button"
                            disabled={lines.length <= 2}
                            onClick={() =>
                              setLines((current) =>
                                current.filter((_, i) => i !== index),
                              )
                            }
                            className="rounded-lg p-2 text-rose-700 hover:bg-rose-50 disabled:opacity-40"
                            aria-label="حذف السطر"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setLines((current) => [...current, { ...EMPTY_LINE }])
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold"
                >
                  <Plus className="h-4 w-4" />
                  إضافة سطر
                </button>
                <p
                  className={`text-sm font-bold ${debitTotal === creditTotal ? "text-emerald-700" : "text-amber-700"}`}
                >
                  المدين: {(debitTotal / 100).toFixed(2)} ر.س · الدائن:{" "}
                  {(creditTotal / 100).toFixed(2)} ر.س
                </p>
              </div>
              {(localError || createEntry.isError) && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {localError || createEntry.error?.message}
                </p>
              )}
            </div>
            <footer className="flex flex-wrap justify-start gap-2 border-t border-slate-100 px-5 py-4 md:px-6">
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createEntry.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                حفظ القيد
              </button>
              <button
                type="button"
                onClick={() => setSaveTemplate(true)}
                disabled={!canManage || lines.length < 2}
                className="rounded-xl border border-indigo-200 px-5 py-2.5 font-semibold text-indigo-700 disabled:opacity-40"
              >
                حفظ كقالب
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={createEntry.isPending}
                className="rounded-xl border border-slate-200 px-5 py-2.5 font-semibold text-slate-700 disabled:opacity-50"
              >
                إلغاء
              </button>
            </footer>
          </form>
        </section>
      </div>
      {showTemplates && (
        <JournalTemplatesDialog
          accounts={accounts}
          onClose={() => setShowTemplates(false)}
          onUseTemplate={applyTemplate}
        />
      )}
      {saveTemplate && (
        <JournalTemplatesDialog
          accounts={accounts}
          initialNotes={notes}
          initialLines={lines.filter((line) => line.account_id).map((line) => ({
            account_id: Number(line.account_id),
            side: moneyHalalas(line.debit) > 0 ? "debit" : "credit",
            amount:
              moneyHalalas(line.debit || line.credit) > 0
                ? String(moneyHalalas(line.debit || line.credit) / 100)
                : "",
            description: line.description,
          }))}
          onClose={() => setSaveTemplate(false)}
        />
      )}
    </>
  );
}
