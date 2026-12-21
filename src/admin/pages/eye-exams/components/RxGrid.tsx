import { cn } from "@/shared/lib/utils";

interface RxRow {
  sph: string; cyl: string; axis: string;
  add: string; prism: string; base: string; va: string;
}

interface Props {
  od: RxRow; os: RxRow;
  onOd: (f: keyof RxRow, v: string) => void;
  onOs: (f: keyof RxRow, v: string) => void;
  onCopy?: () => void;
  axisError?: boolean; // OS axis out of range
}

function Cell({
  value, onChange, error, placeholder,
}: { value: string; onChange: (v: string) => void; error?: boolean; placeholder?: string }) {
  return (
    <input
      type="text" value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        "w-full min-w-[70px] rounded-lg border bg-slate-50 px-3 py-2.5 text-sm text-center outline-none transition font-medium",
        "focus:ring-2 focus:ring-indigo-200 focus:bg-white placeholder:text-slate-400",
        error
          ? "border-rose-400 bg-rose-50 text-rose-700 focus:border-rose-500 focus:ring-rose-200"
          : "border-slate-200 text-slate-700 focus:border-indigo-400"
      )}
    />
  );
}

export function RxGrid({ od, os, onOd, onOs, onCopy, axisError }: Props) {
  return (
    <div dir="rtl">
      {/* Copy button */}
      {onCopy && (
        <div className="flex justify-start mb-3">
          <button onClick={onCopy} type="button"
            className="flex items-center gap-1.5 text-xs text-indigo-500 hover:text-indigo-700 transition cursor-pointer font-semibold">
            <span>⎘</span> نسخ الوصفة السابقة
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100 hover:scrollbar-thumb-slate-400">
        <table className="w-full text-center text-sm" dir="ltr">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide min-w-[90px]">SPH</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide min-w-[90px]">CYL</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide min-w-[90px]">AXIS</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide min-w-[90px]">ADD</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide min-w-[90px]">PRISM</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide min-w-[90px]">BASE</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wide min-w-[90px]">VA</th>
              <th className="px-4 py-3 text-xs font-bold text-indigo-500 w-16" />
            </tr>
          </thead>
          <tbody>
            {/* OD */}
            <tr className="border-b border-slate-100">
              <td className="px-3 py-3">
                <Cell value={od.sph} onChange={v => onOd("sph", v)} placeholder="0.00" />
              </td>
              <td className="px-3 py-3">
                <Cell value={od.cyl} onChange={v => onOd("cyl", v)} placeholder="0.00" />
              </td>
              <td className="px-3 py-3">
                <Cell value={od.axis} onChange={v => onOd("axis", v)} placeholder="180–0" />
              </td>
              <td className="px-3 py-3">
                <Cell value={od.add} onChange={v => onOd("add", v)} placeholder="—" />
              </td>
              <td className="px-3 py-3">
                <Cell value={od.prism} onChange={v => onOd("prism", v)} placeholder="—" />
              </td>
              <td className="px-3 py-3">
                <Cell value={od.base} onChange={v => onOd("base", v)} placeholder="—" />
              </td>
              <td className="px-3 py-3">
                <Cell value={od.va} onChange={v => onOd("va", v)} placeholder="6/6" />
              </td>
              <td className="px-4 py-3 text-sm font-bold text-indigo-500">OD</td>
            </tr>
            {/* OS */}
            <tr>
              <td className="px-3 py-3">
                <Cell value={os.sph} onChange={v => onOs("sph", v)} placeholder="0.00" />
              </td>
              <td className="px-3 py-3">
                <Cell value={os.cyl} onChange={v => onOs("cyl", v)} placeholder="0.00" />
              </td>
              <td className="px-3 py-3">
                <Cell value={os.axis} onChange={v => onOs("axis", v)} error={axisError} placeholder="180–0" />
              </td>
              <td className="px-3 py-3">
                <Cell value={os.add} onChange={v => onOs("add", v)} placeholder="—" />
              </td>
              <td className="px-3 py-3">
                <Cell value={os.prism} onChange={v => onOs("prism", v)} placeholder="—" />
              </td>
              <td className="px-3 py-3">
                <Cell value={os.base} onChange={v => onOs("base", v)} placeholder="—" />
              </td>
              <td className="px-3 py-3">
                <Cell value={os.va} onChange={v => onOs("va", v)} placeholder="6/6" />
              </td>
              <td className="px-4 py-3 text-sm font-bold text-indigo-500">OS</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export type { RxRow };
