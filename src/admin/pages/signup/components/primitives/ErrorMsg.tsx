import { AlertCircle } from "lucide-react";

export function ErrorMsg({ msg }: { msg: string }) {
  if (!msg) return null;
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
        <AlertCircle className="h-4 w-4" aria-hidden="true" />
      </span>
      <p className="pt-1 text-[13px] leading-6 text-red-800">{msg}</p>
    </div>
  );
}