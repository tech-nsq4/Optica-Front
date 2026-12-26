import { useMemo, useState, type FormEvent } from "react";
import { AlertTriangle, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { ApiError } from "@/shared/services/api";
import {
  useCreateJournalTemplate,
  useDeleteJournalTemplate,
  useJournalTemplates,
  useUpdateJournalTemplate,
} from "@/admin/hooks/useJournal";
import type {
  JournalTemplate,
  JournalTemplateLinePayload,
  LedgerAccount,
} from "@/admin/services/journal.service";

type DraftLine = {
  account_id: string;
  side: "debit" | "credit";
  amount: string;
  description: string;
};

type SeedLine = {
  account_id: number;
  side: "debit" | "credit";
  amount: string;
  description: string;
};

const EMPTY_LINE: DraftLine = {
  account_id: "",
  side: "debit",
  amount: "",
  description: "",
};
export function JournalTemplatesDialog({
  accounts,
  onClose,
  onUseTemplate,
  initialLines,
  initialNotes,
}: {
  accounts: LedgerAccount[];
  onClose: () => void;
  onUseTemplate?: (template: JournalTemplate) => void;
  initialLines?: SeedLine[];
  initialNotes?: string;
}) {
  const { data, isLoading, isError, error } = useJournalTemplates();
  const createTemplate = useCreateJournalTemplate();
  const updateTemplate = useUpdateJournalTemplate();
  const deleteTemplate = useDeleteJournalTemplate();
  const [editing, setEditing] = useState<JournalTemplate | null>(null);
  const [isCreating, setIsCreating] = useState(initialLines !== undefined);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [lines, setLines] = useState<DraftLine[]>(() => initialLines?.length
    ? initialLines.map((line) => ({ ...line, account_id: String(line.account_id) }))
    : [{ ...EMPTY_LINE }, { ...EMPTY_LINE, side: "credit" }]);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [localError, setLocalError] = useState("");
  const templates = data?.data.templates ?? [];
  const activeLeafAccounts = useMemo(
    () => accounts.filter((account) => account.active && !account.group),
    [accounts],
  );
  const mutation = editing ? updateTemplate : createTemplate;

  const beginCreate = () => {
    setEditing(null);
    setIsCreating(true);
    setName("");
    setNotes(initialNotes ?? "");
    setLines(
      initialLines?.length
        ? initialLines.map((line) => ({
            ...line,
            account_id: String(line.account_id),
          }))
        : [{ ...EMPTY_LINE }, { ...EMPTY_LINE, side: "credit" }],
    );
    setLocalError("");
  };

  const beginEdit = (template: JournalTemplate) => {
    setEditing(template);
    setIsCreating(true);
    setName(template.name);
    setNotes(template.notes ?? "");
    setLines(
      template.lines.map((line) => ({
        account_id: String(line.account_id),
        side: line.side,
        amount: line.amount == null ? "" : String(line.amount / 100),
        description: line.description ?? "",
      })),
    );
    setLocalError("");
  };

  const cancelEdit = () => {
    setIsCreating(false);
    setEditing(null);
    setLocalError("");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setLocalError("");
    const validLines = lines.filter((line) => line.account_id);
    if (!name.trim()) return setLocalError("اكتب اسم القالب.");
    if (validLines.length < 2 || validLines.length > 50)
      return setLocalError("القالب لازم يحتوي من سطرين إلى 50 سطرًا.");
    if (
      !validLines.some((line) => line.side === "debit") ||
      !validLines.some((line) => line.side === "credit")
    ) {
      return setLocalError(
        "لازم يحتوي القالب على سطر مدين وسطر دائن على الأقل.",
      );
    }
    if (
      validLines.some(
        (line) =>
          !activeLeafAccounts.some(
            (account) => account.id === Number(line.account_id),
          ),
      )
    ) {
      return setLocalError("اختر حسابًا فرعيًا نشطًا لكل سطر.");
    }

    const payloadLines: JournalTemplateLinePayload[] = validLines.map(
      (line) => {
        const amount =
          line.amount.trim() === ""
            ? null
            : Math.round(Number(line.amount) * 100);
        return {
          account_id: Number(line.account_id),
          side: line.side,
          amount,
          description: line.description.trim() || null,
        };
      },
    );
    if (
      payloadLines.some(
        (line) =>
          line.amount !== null &&
          (!Number.isInteger(line.amount) || line.amount < 1),
      )
    ) {
      return setLocalError("المبلغ لازم يكون أكبر من صفر أو يترك فارغًا.");
    }
    if (payloadLines.every((line) => line.amount !== null)) {
      const debit = payloadLines
        .filter((line) => line.side === "debit")
        .reduce((sum, line) => sum + (line.amount ?? 0), 0);
      const credit = payloadLines
        .filter((line) => line.side === "credit")
        .reduce((sum, line) => sum + (line.amount ?? 0), 0);
      if (debit !== credit)
        return setLocalError(
          "مجموع المدين والدائن لازم يكون متساويًا لما تكون كل المبالغ ثابتة.",
        );
    }
    const payload = {
      name: name.trim(),
      notes: notes.trim() || null,
      lines: payloadLines,
    };
    if (editing) {
      updateTemplate.mutate({ id: editing.id, payload }, { onSuccess: cancelEdit });
    } else {
      createTemplate.mutate(payload, { onSuccess: cancelEdit });
    }
  };

  const serverError =
    mutation.error instanceof ApiError
      ? Object.values(mutation.error.errors ?? {})
          .flat()
          .join("، ")
      : mutation.error?.message;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 md:p-6"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="journal-templates-title"
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        dir="rtl"
      >
        <header className="flex items-start justify-between border-b border-slate-100 px-5 py-4 md:px-6">
          <div>
            <h2
              id="journal-templates-title"
              className="text-xl font-bold text-slate-900"
            >
              قوالب القيود الجاهزة
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              القالب يملأ نموذج القيد اليدوي، ثم يُحفظ القيد بالطريقة المعتادة.
            </p>
          </div>
          <button
            type="button"
            aria-label="إغلاق"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-5 md:p-6">
          {isCreating ? (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <label className="text-sm font-semibold text-slate-700">
                  اسم القالب
                  <input
                    required
                    maxLength={120}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  ملاحظات القيد المقترحة
                  <input
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5"
                  />
                </label>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[780px] text-right text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="p-3">الحساب</th>
                      <th className="p-3">الجهة</th>
                      <th className="p-3">المبلغ (ر.س، اختياري)</th>
                      <th className="p-3">البيان</th>
                      <th className="p-3">إجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((line, index) => {
                      const accountId = Number(line.account_id);
                      const selectedAccount = editing?.lines.find(
                        (item) => item.account_id === accountId,
                      );
                      const isUnavailable =
                        !!line.account_id &&
                        !activeLeafAccounts.some(
                          (account) => account.id === accountId,
                        );
                      return (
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
                              {isUnavailable && (
                                <option value={line.account_id}>
                                  {selectedAccount?.code} —{" "}
                                  {selectedAccount?.name} (غير نشط)
                                </option>
                              )}
                              {activeLeafAccounts.map((account) => (
                                <option key={account.id} value={account.id}>
                                  {account.code} — {account.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-2">
                            <select
                              value={line.side}
                              onChange={(event) =>
                                setLines((current) =>
                                  current.map((item, i) =>
                                    i === index
                                      ? {
                                          ...item,
                                          side: event.target
                                            .value as DraftLine["side"],
                                        }
                                      : item,
                                  ),
                                )
                              }
                              className="rounded-lg border border-slate-200 px-2 py-2"
                            >
                              <option value="debit">مدين</option>
                              <option value="credit">دائن</option>
                            </select>
                          </td>
                          <td className="p-2">
                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              value={line.amount}
                              onChange={(event) =>
                                setLines((current) =>
                                  current.map((item, i) =>
                                    i === index
                                      ? { ...item, amount: event.target.value }
                                      : item,
                                  ),
                                )
                              }
                              placeholder="فارغ"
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
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={lines.length >= 50}
                  onClick={() =>
                    setLines((current) => [...current, { ...EMPTY_LINE }])
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                  إضافة سطر
                </button>
                <span className="text-xs text-slate-500">
                  المبالغ تُرسل بالهللة. اترك المبلغ فارغًا ليُستكمل عند إنشاء
                  القيد.
                </span>
              </div>
              {(localError || serverError) && (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
                >
                  {localError || serverError}
                </p>
              )}
              <footer className="flex justify-start gap-2 border-t border-slate-100 pt-4">
                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white disabled:opacity-50"
                >
                  {mutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  حفظ القالب
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 font-semibold text-slate-700"
                >
                  رجوع
                </button>
              </footer>
            </form>
          ) : (
            <>
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
                </div>
              ) : isError ? (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700"
                >
                  تعذر تحميل القوالب:{" "}
                  {error instanceof Error ? error.message : "حدث خطأ غير متوقع"}
                </p>
              ) : templates.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-8 text-center text-slate-500">
                  لا توجد قوالب محفوظة حتى الآن.
                </p>
              ) : (
                <div className="space-y-3">
                  {templates.map((template) => {
                    const inactive = template.lines.some(
                      (line) => !line.is_active,
                    );
                    return (
                      <article
                        key={template.id}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-bold text-slate-900">
                              {template.name}
                            </h3>
                            {template.notes && (
                              <p className="mt-1 text-sm text-slate-500">
                                {template.notes}
                              </p>
                            )}
                            <p className="mt-2 text-xs text-slate-500">
                              {template.lines.length} سطر ·{" "}
                              {template.has_fixed_amounts
                                ? "مبالغ ثابتة"
                                : "يحتاج استكمال مبالغ"}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {onUseTemplate && (
                              <button
                                type="button"
                                onClick={() => onUseTemplate(template)}
                                className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white"
                              >
                                استخدام القالب
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => beginEdit(template)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                            >
                              <Pencil className="h-4 w-4" />
                              تعديل
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteId(template.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-2 text-sm text-rose-700"
                            >
                              <Trash2 className="h-4 w-4" />
                              حذف
                            </button>
                          </div>
                        </div>
                        {inactive && (
                          <p className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            في القالب حساب غير نشط أو لم يعد حسابًا فرعيًا. عدّل
                            القالب قبل استخدامه لإنشاء قيد.
                          </p>
                        )}
                        {deleteId === template.id && (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
                            <span>تأكيد حذف القالب «{template.name}»؟</span>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={deleteTemplate.isPending}
                                onClick={() =>
                                  deleteTemplate.mutate(template.id, {
                                    onSuccess: () => setDeleteId(null),
                                  })
                                }
                                className="rounded-lg bg-rose-700 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                              >
                                {deleteTemplate.isPending
                                  ? "جارٍ الحذف…"
                                  : "تأكيد الحذف"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteId(null)}
                                className="rounded-lg border border-rose-200 px-3 py-1.5"
                              >
                                تراجع
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
              {deleteTemplate.isError && (
                <p role="alert" className="mt-3 text-sm text-rose-700">
                  تعذر حذف القالب: {deleteTemplate.error.message}
                </p>
              )}
              <footer className="mt-4 flex justify-start border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={beginCreate}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  قالب جديد
                </button>
              </footer>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
