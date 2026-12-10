import { AlertCircle } from "lucide-react";

interface ErrorBoxProps {
  message: string;
}

export function ErrorBox({ message }: ErrorBoxProps) {
  return (
    <div className="flex items-center justify-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
      <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
      <span>{message}</span>
    </div>
  );
}
