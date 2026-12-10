import { AlertCircle } from "lucide-react";

export function ErrorMsg({ msg }: { msg: string }) {
  if (!msg) return null;
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
      <p className="text-[13px] leading-5 text-red-700">{msg}</p>
    </div>
  );
}
