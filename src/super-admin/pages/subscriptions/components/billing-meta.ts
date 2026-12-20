export const INVOICE_STATUS: Record<string, { label: string; pill: string; dot: string }> = {
  paid:    { label: "\u0645\u062f\u0641\u0648\u0639\u0629",     pill: "bg-emerald-50 text-emerald-700 ring-emerald-100", dot: "bg-emerald-500" },
  pending: { label: "\u0627\u0646\u062a\u0638\u0627\u0631",     pill: "bg-amber-50 text-amber-700 ring-amber-100",       dot: "bg-amber-500"   },
  failed:  { label: "\u0641\u0634\u0644 \u0627\u0644\u062e\u0635\u0645", pill: "bg-red-50 text-red-600 ring-red-100",    dot: "bg-red-500"     },
  overdue: { label: "\u0645\u062a\u0623\u062e\u0631\u0629",     pill: "bg-red-50 text-red-600 ring-red-100",             dot: "bg-red-500"     },
};

export const statusMeta = (s: string) =>
  INVOICE_STATUS[s] ?? { label: s, pill: "bg-slate-100 text-slate-500 ring-slate-200", dot: "bg-slate-400" };

const TINTS = [
  "from-indigo-500 to-violet-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-sky-500 to-blue-500",
  "from-rose-500 to-pink-500",
];

export function tintFor(name?: string | null) {
  const n = (name ?? "?").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return TINTS[n % TINTS.length];
}
