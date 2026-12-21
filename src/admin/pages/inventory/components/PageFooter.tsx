import { Check, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

export function PageFooter({
  onCancel,
  onSave,
  canSave,
  isPending,
}: {
  onCancel: () => void;
  onSave: () => void;
  canSave: boolean;
  isPending: boolean;
}) {
  return (
    <div
      className="rounded-2xl bg-white px-6 py-4 flex items-center justify-between"
      style={{ boxShadow: SHADOW }}
    >
      <button
        type="button"
        onClick={onCancel}
        className="text-sm text-slate-500 hover:text-slate-700 transition cursor-pointer"
      >
        إلغاء
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={!canSave}
        className={cn(
          "flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-bold text-white",
          "hover:bg-teal-600 transition cursor-pointer active:scale-95",
          "disabled:opacity-50 disabled:cursor-not-allowed"
        )}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Check className="h-4 w-4" />
        )}
        حفظ الصنف
      </button>
    </div>
  );
}
