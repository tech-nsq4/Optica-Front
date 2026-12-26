import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Plus, Upload, X } from "lucide-react";
import {
  useCreateBankReconciliation,
  useUploadBankReconciliationCsv,
} from "@/admin/hooks/useJournal";
import type {
  BankReconciliationListItem,
  BankStatementJsonLine,
  LedgerAccount,
} from "@/admin/services/journal.service";
import { BankReconciliationModal } from "./BankReconciliationModal";
import {
  bankCode,
  currentMonth,
  latestForAccount,
  monthAfter,
  money,
  parseCsv,
  sarToHalalas,
} from "./bankReconciliation.utils";

export function BankReconciliationUploadDialog({
  accounts,
  history,
  automaticStarted,
  onClose,
}: {
  accounts: LedgerAccount[];
  history: BankReconciliationListItem[];
  automaticStarted: boolean;
  onClose: () => void;
}) {
  const bankAccounts = accounts.filter(
    (account) => !account.group && account.treasury === "bank",
  );
  const defaultAccount =
    bankAccounts.find((account) => account.code === bankCode) ??
    bankAccounts[0];
  const latest = defaultAccount
    ? latestForAccount(history, defaultAccount.id)
    : undefined;
  const [mode, setMode] = useState<"csv" | "json">("csv");
  const [accountId, setAccountId] = useState(
    defaultAccount ? String(defaultAccount.id) : "",
  );
  const [month, setMonth] = useState(
    latest ? monthAfter(latest.month) : currentMonth(),
  );
  const [opening, setOpening] = useState(
    latest ? String(latest.statement_closing / 100) : "0.00",
  );
  const [closing, setClosing] = useState("0.00");
  const [file, setFile] = useState<File | null>(null);
  const [lines, setLines] = useState<BankStatementJsonLine[]>([
    { date: `${currentMonth()}-01`, amount: 0, description: "", reference: "" },
  ]);
  const [jsonAmounts, setJsonAmounts] = useState(["0.00"]);
  const [error, setError] = useState("");
  const create = useCreateBankReconciliation();
  const upload = useUploadBankReconciliationCsv();

  useEffect(() => {
    const selectedId = Number(accountId);
    const previous = selectedId
      ? latestForAccount(history, selectedId)
      : undefined;
    setMonth(previous ? monthAfter(previous.month) : currentMonth());
    setOpening(
      previous ? (previous.statement_closing / 100).toFixed(2) : "0.00",
    );
  }, [accountId, history]);
  const readFile = async (selected: File | null) => {
    setFile(selected);
    if (selected && selected.size > 5 * 1024 * 1024) {
      setError("أقصى حجم لملف الكشف 5 ميجابايت.");
      setFile(null);
    } else setError("");
  };
  const [csvParsed, setCsvParsed] = useState<{
    sum: number | null;
    count: number;
  } | null>(null);
  useEffect(() => {
    let cancelled = false;
    if (!file) {
      setCsvParsed(null);
      return;
    }
    void file
      .text()
      .then((text) => {
        if (!cancelled) setCsvParsed(parseCsv(text));
      })
      .catch(() => {
        if (!cancelled) setCsvParsed({ sum: null, count: 0 });
      });
    return () => {
      cancelled = true;
    };
  }, [file]);
  const lineTotal =
    mode === "csv"
      ? (csvParsed?.sum ?? null)
      : lines.reduce((sum, line) => sum + line.amount, 0);
  const openingHalalas = sarToHalalas(opening),
    closingHalalas = sarToHalalas(closing);
  const computedClosing =
    lineTotal === null ? null : openingHalalas + lineTotal;
  const balanced =
    computedClosing === null || computedClosing === closingHalalas;
  const pending = create.isPending || upload.isPending;
  const setLine = (
    index: number,
    key: keyof BankStatementJsonLine,
    value: string,
  ) => {
    setLines((current) =>
      current.map((line, i) =>
        i !== index
          ? line
          : key === "amount"
            ? { ...line, amount: sarToHalalas(value) }
            : { ...line, [key]: value },
      ),
    );
    if (key === "amount")
      setJsonAmounts((current) =>
        current.map((amount, i) => (i === index ? value : amount)),
      );
  };
  const addLine = () => {
    setLines((current) => [
      ...current,
      {
        date: `${month || currentMonth()}-01`,
        amount: 0,
        description: "",
        reference: "",
      },
    ]);
    setJsonAmounts((current) => [...current, "0.00"]);
  };
  const navigate = useNavigate();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!month || !/^\d{4}-\d{2}$/.test(month) || month > currentMonth())
      return setError("اختار شهرًا صالحًا غير مستقبلي.");
    if (!Number.isFinite(openingHalalas) || !Number.isFinite(closingHalalas))
      return setError("راجع رصيد أول الكشف وآخره.");
    if (computedClosing !== null && !balanced)
      return setError(
        "رصيد أول الكشف مع مجموع السطور لا يساوي رصيد آخر الكشف.",
      );
    if (!automaticStarted)
      return setError(
        "ابدأ القيود التلقائية من صفحة قيود اليومية قبل رفع الكشف.",
      );
    const common = {
      month,
      ...(accountId ? { account_id: Number(accountId) } : {}),
      statement_opening: openingHalalas,
      statement_closing: closingHalalas,
    };
    const options = {
      onSuccess: (response: { data: { reconciliation: { id: number } } }) => {
        onClose();
        navigate(
          `/journal/bank-reconciliations/${response.data.reconciliation.id}`,
        );
      },
      onError: (cause: Error) => setError(cause.message),
    };
    if (mode === "csv") {
      if (!file) return setError("اختار ملف CSV أو TXT أولًا.");
      upload.mutate({ ...common, file }, options);
    } else {
      const cleaned = lines.filter(
        (line) => line.description.trim() || line.amount !== 0,
      );
      if (!cleaned.length)
        return setError("أضف سطرًا واحدًا على الأقل في كشف البنك.");
      if (cleaned.some((line) => !line.date || !line.description.trim()))
        return setError("أكمل التاريخ والبيان لكل سطر.");
      create.mutate(
        {
          ...common,
          lines: cleaned.map((line) => ({
            ...line,
            description: line.description.trim(),
            ...(line.reference?.trim()
              ? { reference: line.reference.trim() }
              : { reference: undefined }),
          })),
        },
        options,
      );
    }
  };
  const field =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50";
  return (
    <BankReconciliationModal title="رفع كشف بنك جديد" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2 sm:p-5">
          <label className="text-sm font-semibold text-slate-700">
            الحساب البنكي
            <select
              className={field}
              value={accountId}
              onChange={(event) => setAccountId(event.target.value)}
            >
              <option value="">الحساب الافتراضي</option>
              {bankAccounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.code} — {account.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-slate-700">
            شهر الكشف
            <input
              required
              type="month"
              className={field}
              value={month}
              max={currentMonth()}
              onChange={(event) => setMonth(event.target.value)}
            />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            رصيد أول الكشف (ر.س)
            <input
              required
              type="number"
              step="0.01"
              className={field}
              value={opening}
              onChange={(event) => setOpening(event.target.value)}
            />
          </label>
          <label className="text-sm font-semibold text-slate-700">
            رصيد آخر الكشف (ر.س)
            <input
              required
              type="number"
              step="0.01"
              className={field}
              value={closing}
              onChange={(event) => setClosing(event.target.value)}
            />
          </label>
        </div>
        <div className="inline-flex w-full gap-1 rounded-xl bg-slate-100 p-1 sm:w-auto">
          <button
            type="button"
            onClick={() => setMode("csv")}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${mode === "csv" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
          >
            ملف CSV / TXT
          </button>
          <button
            type="button"
            onClick={() => setMode("json")}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${mode === "json" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
          >
            إدخال يدوي
          </button>
        </div>
        {mode === "csv" ? (
          <label className="block rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm font-semibold text-slate-700">
            ملف الكشف (حتى 5 ميجابايت)
            <input
              type="file"
              accept=".csv,.txt,text/csv,text/plain"
              className={`${field} file:ml-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:font-semibold file:text-indigo-700`}
              onChange={(event) =>
                void readFile(event.target.files?.[0] ?? null)
              }
            />
          </label>
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full min-w-[720px] text-right text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    {["التاريخ", "البيان", "المبلغ (ر.س)", "المرجع", ""].map(
                      (item, i) => (
                        <th key={`${item}-${i}`} className="px-2 py-2">
                          {item}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line, index) => (
                    <tr key={index} className="border-t border-slate-100 even:bg-slate-50/40">
                      <td className="p-2">
                        <input
                          type="date"
                          className={field}
                          value={line.date}
                          onChange={(event) =>
                            setLine(index, "date", event.target.value)
                          }
                        />
                      </td>
                      <td className="p-2">
                        <input
                          className={field}
                          value={line.description}
                          onChange={(event) =>
                            setLine(index, "description", event.target.value)
                          }
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          step="0.01"
                          className={field}
                          value={jsonAmounts[index]}
                          onChange={(event) =>
                            setLine(index, "amount", event.target.value)
                          }
                        />
                      </td>
                      <td className="p-2">
                        <input
                          className={field}
                          value={line.reference ?? ""}
                          onChange={(event) =>
                            setLine(index, "reference", event.target.value)
                          }
                        />
                      </td>
                      <td className="p-2">
                        <button
                          type="button"
                          aria-label="حذف السطر"
                          className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                          onClick={() => {
                            setLines((current) =>
                              current.filter((_, i) => i !== index),
                            );
                            setJsonAmounts((current) =>
                              current.filter((_, i) => i !== index),
                            );
                          }}
                        >
                          <X size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={addLine}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
            >
              <Plus size={16} /> إضافة سطر
            </button>
          </div>
        )}
        <div
          className={`rounded-2xl border p-4 text-sm ${computedClosing === null ? "border-slate-200 bg-slate-50 text-slate-600" : balanced ? "border-emerald-100 bg-emerald-50/70 text-emerald-800" : "border-rose-100 bg-rose-50 text-rose-700"}`}
        >
          <p className="font-bold">
            رصيد أول الكشف + مجموع السطور = رصيد آخر الكشف
          </p>
          <p className="mt-1">
            {money(openingHalalas)} +{" "}
            {lineTotal === null ? "بانتظار تحليل الملف" : money(lineTotal)} ={" "}
            {computedClosing === null ? "—" : money(computedClosing)} (المسجل:{" "}
            {money(closingHalalas)})
          </p>
          {file && csvParsed?.sum !== null && csvParsed && (
            <p className="mt-1">
              تم تحليل {csvParsed.count} سطرًا بمبالغ غير صفرية.
            </p>
          )}
        </div>
        {!automaticStarted && (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            ابدأ القيود التلقائية من صفحة قيود اليومية أولًا؛ لن يقبل النظام رفع
            الكشف قبل ذلك.
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700"
          >
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 font-semibold"
          >
            إلغاء
          </button>
          <button
            type="submit"
            disabled={
              pending ||
              !automaticStarted ||
              (computedClosing !== null && !balanced)
            }
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Upload size={16} />
            )}
            رفع الكشف ومطابقته
          </button>
        </div>
      </form>
    </BankReconciliationModal>
  );
}

