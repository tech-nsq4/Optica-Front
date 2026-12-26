import { cn } from "@/shared/lib/utils";
import { PERMISSION_GROUPS } from "../rolesData";
import { RoleCheckbox } from "./RoleCheckbox";

interface Props {
  group: (typeof PERMISSION_GROUPS)[0];
  checked: string[];
  isSystem: boolean;
  disabled?: boolean;
  onToggle: (key: string) => void;
  onToggleAll: (keys: string[], value: boolean) => void;
}

export function PermGroup({
  group,
  checked,
  isSystem,
  disabled = false,
  onToggle,
  onToggleAll,
}: Props) {
  const keys = group.permissions.map((p) => p.key);
  const isDisabled = isSystem || disabled;
  const allOn = keys.every((k) => checked.includes(k));
  const count = keys.filter((k) => checked.includes(k)).length;

  return (
    <div>
      {/* Group header */}
      <div className="flex items-center justify-between py-3 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {count}/{keys.length}
          </span>
          <RoleCheckbox
            checked={allOn}
            disabled={isDisabled}
            onChange={() => onToggleAll(keys, !allOn)}
          />
          <span className="text-xs font-semibold text-slate-400">الكل</span>
        </div>
        <h4 className="text-sm font-bold text-slate-700">{group.label}</h4>
      </div>

      {/* Permissions 2-column grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-0 pb-2">
        {group.permissions.map((perm) => {
          const on = isSystem || checked.includes(perm.key);
          return (
            <div
              key={perm.key}
              onClick={() => !isDisabled && onToggle(perm.key)}
              className={cn(
                "flex items-start gap-3 py-2.5 cursor-pointer",
                isDisabled && "cursor-not-allowed",
              )}
            >
              {/* النص أولاً — يظهر على اليمين في RTL */}
              <div className="flex-1 text-right min-w-0">
                <p
                  className={cn(
                    "text-sm font-semibold leading-tight",
                    on ? "text-slate-800" : "text-slate-500",
                  )}
                >
                  {perm.label}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                  {perm.description}
                </p>
                <p className="text-[10px] font-mono text-slate-300 mt-0.5">
                  {perm.key}
                </p>
              </div>
              {/* Checkbox — يظهر على الشمال */}
              <div className="mt-0.5 shrink-0">
                <RoleCheckbox checked={on} disabled={isDisabled} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
