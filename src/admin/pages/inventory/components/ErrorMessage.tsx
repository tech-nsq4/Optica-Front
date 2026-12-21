import { AlertCircle } from "lucide-react";

export function ErrorMessage({
  message,
  errors,
}: {
  message: string;
  errors?: Record<string, string>;
}) {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
      <div>
        <p>{message}</p>
        {errors && Object.entries(errors).length > 0 && (
          <ul className="mt-2 space-y-0.5 text-xs">
            {Object.entries(errors).map(([k, v]) => (
              <li key={k}>
                <span className="font-mono text-red-400">{k}:</span> {v}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
