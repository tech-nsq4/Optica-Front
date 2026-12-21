import { useState } from "react";
import { Shield } from "lucide-react";
import { useDismiss } from "@/shared/hooks/useDismiss";
import { usePermissions } from "@/admin/hooks/usePermissions";

/** Dev-only: shows the current user's permissions. Renders nothing in production. */
export function PermissionsDebug() {
  if (!import.meta.env.DEV) return null;
  return <PermissionsDebugPanel />;
}

function PermissionsDebugPanel() {
  const [open, setOpen] = useState(false);
  const permissions = usePermissions();
  const ref = useDismiss<HTMLDivElement>(open, () => setOpen(false));

  return (
    <div ref={ref} dir="rtl" className="fixed bottom-4 left-4 z-50">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="عرض الصلاحيات"
        aria-expanded={open}
        title="عرض الصلاحيات"
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
      >
        <Shield className="h-5 w-5" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="الصلاحيات الحالية"
          className="absolute bottom-14 left-0 w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-slate-200 bg-white p-4 shadow-xl"
        >
          <div className="mb-2 flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="text-sm font-bold text-slate-800">الصلاحيات الحالية</h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-pointer text-xs text-slate-400 hover:text-slate-600"
            >
              إغلاق
            </button>
          </div>

          {permissions.length === 0 ? (
            <p className="text-sm text-slate-500">لا توجد صلاحيات</p>
          ) : (
            <ul className="max-h-96 space-y-1 overflow-y-auto text-right">
              {permissions.map((perm) => (
                <li
                  key={perm}
                  className="rounded bg-indigo-50 px-2 py-1 font-mono text-xs text-indigo-700"
                >
                  {perm}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 border-t border-slate-200 pt-2 text-xs text-slate-400">
            المجموع: {permissions.length} صلاحية
          </div>
        </div>
      )}
    </div>
  );
}