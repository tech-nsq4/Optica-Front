import { useState } from "react";
import { Shield } from "lucide-react";
import { usePermissions } from "@/admin/hooks/usePermissions";

/**
 * Debug component to view current user permissions
 * Only shows in development
 */
export function PermissionsDebug() {
  const [open, setOpen] = useState(false);
  const permissions = usePermissions();

  // Only show in development
  if (import.meta.env.PROD) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <button
        onClick={() => setOpen(!open)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 transition"
        title="عرض الصلاحيات"
      >
        <Shield className="h-5 w-5" />
      </button>

      {open && (
        <div className="absolute bottom-14 left-0 w-80 rounded-lg border border-slate-200 bg-white p-4 shadow-xl">
          <div className="mb-2 flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="text-sm font-bold text-slate-800">الصلاحيات الحالية</h3>
            <button
              onClick={() => setOpen(false)}
              className="text-xs text-slate-400 hover:text-slate-600"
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
                  className="rounded bg-indigo-50 px-2 py-1 text-xs font-mono text-indigo-700"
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
