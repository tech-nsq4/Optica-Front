import { cn } from "@/shared/lib/utils";
import { type PermissionGroup } from "../rolesData";

interface Props {
  group:       PermissionGroup;
  checked:     string[];
  isSystem:    boolean;
  onToggle:    (key: string) => void;
  onToggleAll: (keys: string[], value: boolean) => void;
}

export function PermissionSection({ group, checked, isSystem, onToggle, onToggleAll }: Props) {
  const keys      = group.permissions.map(p => p.key);
  const allOn     = keys.every(k => checked.includes(k));
  const count     = keys.filter(k => checked.includes(k)).length;

  return (
    <div className="border-t border-slate-100 pt-4">
      {/* Section header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono">{count}/{keys.length}</span>
          {/* Toggle all checkbox */}
          <div
            onClick={() => !isSystem && onToggleAll(keys, !allOn)}
            className={cn(
              "flex h-4 w-4 items-center justify-center rounded border-2 transition",
              isSystem
                ? "border-indigo-300 bg-indigo-500 cursor-not-allowed"
                : allOn
                  ? "border-indigo-600 bg-indigo-600 cursor-pointer"
                  : "border-slate-300 hover:border-indigo-400 cursor-pointer"
            )}>
            {(allOn || isSystem) && <span className="text-white text-[8px] font-bold leading-none">✓</span>}
          </div>
          <span className="text-[11px] font-semibold text-slate-400">الكل</span>
        </div>
        <h4 className="text-sm font-bold text-slate-700">{group.label}</h4>
      </div>

      {/* Permissions grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {group.permissions.map(perm => {
          const on = checked.includes(perm.key);
          return (
            <div
              key={perm.key}
              onClick={() => !isSystem && onToggle(perm.key)}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-3 transition",
                isSystem
                  ? "border-slate-100 bg-slate-50 cursor-not-allowed"
                  : on
                    ? "border-indigo-100 bg-indigo-50/60 cursor-pointer hover:bg-indigo-50"
                    : "border-slate-100 bg-white cursor-pointer hover:border-indigo-200 hover:bg-slate-50"
              )}>
              {/* Checkbox */}
              <div className={cn(
                "flex h-4 w-4 shrink-0 mt-0.5 items-center justify-center rounded border-2 transition",
                on
                  ? "border-indigo-600 bg-indigo-600"
                  : "border-slate-300"
              )}>
                {on && <span className="text-white text-[8px] font-bold leading-none">✓</span>}
              </div>

              {/* Info */}
              <div className="flex-1 text-right min-w-0">
                <p className={cn("text-xs font-semibold leading-tight", on ? "text-slate-800" : "text-slate-600")}>
                  {perm.label}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{perm.description}</p>
                <p className="text-[10px] font-mono text-slate-300 mt-1">{perm.key}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
