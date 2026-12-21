import { cn } from "@/shared/lib/utils";
import { SHADOW } from "..";

const TABLE_HEADERS = [
  "رقم الطلب",
  "العميل",
  "الإطار والعدسة",
  "المعمل",
  "الموعد",
  "الحالة",
  "المتبقي",
  "",
];

const SKELETON_WIDTHS = ["w-16", "w-32", "w-40", "w-20", "w-24", "w-20", "w-16", "w-20"];

export function TableLoadingSkeleton() {
  return (
    <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
      <table className="w-full text-right">
        <thead>
          <tr className="border-b border-slate-100">
            {TABLE_HEADERS.map((h, i) => (
              <th
                key={i}
                className="px-4 py-3 text-xs font-semibold text-slate-400 whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3, 4, 5].map((row) => (
            <tr key={row} className="border-b border-slate-50">
              {SKELETON_WIDTHS.map((w, i) => (
                <td key={i} className="px-4 py-3">
                  <div className={cn("h-4 bg-slate-200 rounded animate-pulse", w)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
