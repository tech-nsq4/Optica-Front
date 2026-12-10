import { Save, Loader2, Check } from "lucide-react";

interface SaveButtonProps {
  onClick?: () => void;
  loading?: boolean;
  success?: boolean;
  disabled?: boolean;
}

export function SaveButton({ onClick, loading, success, disabled }: SaveButtonProps) {
  return (
    <button 
      onClick={onClick}
      disabled={disabled || loading}
      className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : success ? (
        <Check className="h-4 w-4" />
      ) : (
        <Save className="h-4 w-4" />
      )}
      {loading ? "جاري الحفظ..." : success ? "تم الحفظ" : "حفظ"}
    </button>
  );
}
