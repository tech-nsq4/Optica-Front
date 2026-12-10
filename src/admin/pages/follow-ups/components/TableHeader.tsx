const HEADERS = [
  "العميل",
  "الفحص",
  "الفرع",
  "تاريخ الإنشاء",
  "الحالة",
  "الإجراءات",
];

export function TableHeader() {
  return (
    <thead>
      <tr className="bg-slate-50 border-b-2 border-slate-200">
        {HEADERS.map((h) => (
          <th
            key={h}
            className="px-4 py-3 text-xs font-semibold text-slate-500 whitespace-nowrap border-l border-slate-200 last:border-l-0"
          >
            {h}
          </th>
        ))}
      </tr>
    </thead>
  );
}
