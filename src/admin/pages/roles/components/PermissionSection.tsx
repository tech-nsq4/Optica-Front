import { cn } from "@/shared/lib/utils";
import { type PermissionGroup } from "../rolesData";

interface Props {
  group: PermissionGroup;
  checked: string[];
  isSystem: boolean;
  onToggle: (key: string) => void;
  onToggleAll: (keys: string[], value: boolean) => void;
}

export function PermissionSection({ group, checked, isSystem, onToggle, onToggleAll }: Props) {
  const keys = group.permissions.map((p) => p.key);
  const count = keys.filter((k) => checked.includes(k)).length;
  const allOn = keys.length > 0 && count === keys.length; // ✅ مفيش true لو فاضية

  return (
    <div className="border-t border-slate-100 pt-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-slate-400">
            {count}/{keys.length}
          </span>
          <button
            type="button"
            role="checkbox"
            aria-checked={isSystem || allOn}
            aria-label={`تحديد كل صلاحيات ${group.label}`}
            disabled={isSystem}
            onClick={() => onToggleAll(keys, !allOn)}
            className={cn(
              "flex h-4 w-4 items-center justify-center rounded border-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
              isSystem
                ? "cursor-not-allowed border-indigo-300 bg-indigo-500"
                : allOn
                  ? "cursor-pointer border-indigo-600 bg-indigo-600"
                  : "cursor-pointer border-slate-300 hover:border-indigo-400"
            )}
          >
            {(allOn || isSystem) && (
              <span className="text-[8px] font-bold leading-none text-white">✓</span>
            )}
          </button>
          <span className="text-[11px] font-semibold text-slate-400">الكل</span>
        </div>
        <h4 className="text-sm font-bold text-slate-700">{group.label}</h4>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {group.permissions.map((perm) => {
          const on = isSystem || checked.includes(perm.key);
          return (
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              disabled={isSystem}
              key={perm.key}
              onClick={() => onToggle(perm.key)}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-3 text-start transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
                isSystem
                  ? "cursor-not-allowed border-slate-100 bg-slate-50"
                  : on
                    ? "cursor-pointer border-indigo-100 bg-indigo-50/60 hover:bg-indigo-50"
                    : "cursor-pointer border-slate-100 bg-white hover:border-indigo-200 hover:bg-slate-50"
              )}
            >
              <div
                className={cn(
                  "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 transition",
                  on ? "border-indigo-600 bg-indigo-600" : "border-slate-300"
                )}
              >
                {on && <span className="text-[8px] font-bold leading-none text-white">✓</span>}
              </div>

              <div className="min-w-0 flex-1 text-right">
                <p className={cn("text-xs font-semibold leading-tight", on ? "text-slate-800" : "text-slate-600")}>
                  {perm.label}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{perm.description}</p>
                <p className="mt-1 font-mono text-[10px] text-slate-300">{perm.key}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}