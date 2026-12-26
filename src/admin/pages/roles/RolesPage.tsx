import { useState, useEffect } from "react";
import { Plus, Info, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW, PERMISSION_GROUPS, ALL_PERMISSIONS } from "./rolesData";
import { PermGroup }    from "./components/PermGroup";
import { NewRoleModal } from "./components/NewRoleModal";
import { useRoles, useCreateRole, useUpdateRole, useDeleteRole } from "@/admin/hooks/useRoles";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import type { ApiRole } from "@/admin/services/roles.service";

export function RolesPage() {
  const canManageRoles = useHasPermission("roles.manage");
  const { data, isLoading } = useRoles();
  const roles = data?.data.roles ?? [];

  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();

  const [activeId,     setActiveId]     = useState<number | null>(null);
  const [showNew,      setShowNew]      = useState(false);
  const [localPerms,   setLocalPerms]   = useState<string[]>([]);
  const [localName,    setLocalName]    = useState("");
  const [deletingId,   setDeletingId]   = useState<number | null>(null);

  // لما تييجي البيانات، اختار أول دور
  useEffect(() => {
    if (roles.length > 0 && activeId === null) {
      setActiveId(roles[0].id);
    }
  }, [roles]);

  // لما يتغير الدور المختار، حدّث الـ local state
  useEffect(() => {
    const active = roles.find(r => r.id === activeId);
    if (active) {
      setLocalPerms([...active.permissions]);
      setLocalName(active.name);
    }
  }, [activeId, data]);

  const active: ApiRole | undefined = roles.find(r => r.id === activeId);

  function togglePerm(key: string) {
    setLocalPerms(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  }

  function toggleAll(keys: string[], value: boolean) {
    setLocalPerms(prev => {
      const perms = new Set(prev);
      keys.forEach(k => value ? perms.add(k) : perms.delete(k));
      return [...perms];
    });
  }

  function handleSave() {
    if (!active || active.is_system) return;
    updateRole.mutate({ id: active.id, payload: { name: localName, permissions: localPerms } });
  }

  function handleDelete(id: number) {
    setDeletingId(id);
    deleteRole.mutate(id, {
      onSuccess: () => {
        const remaining = roles.filter(r => r.id !== id);
        setActiveId(remaining[0]?.id ?? null);
        setDeletingId(null);
      },
      onSettled: () => setDeletingId(null),
    });
  }

  function handleCreate(name: string, basedOn: string) {
    const baseRole = roles.find(r => r.key === basedOn || r.name === basedOn);
    createRole.mutate(
      { name, permissions: baseRole ? [...baseRole.permissions] : [] },
      { onSuccess: (res) => setActiveId(res.data.role.id) }
    );
  }

  const totalPerms  = ALL_PERMISSIONS.length;
  const activeCount = localPerms.length;
  const isDirty     = active && !active.is_system && (
    localName !== active.name ||
    JSON.stringify([...localPerms].sort()) !== JSON.stringify([...active.permissions].sort())
  );

  return (
    <div className="p-6 w-full min-h-full" dir="rtl">

      {/* Header */}
      <div className="rounded-2xl bg-white px-6 py-6 mb-6 border border-slate-100" style={{ boxShadow: SHADOW }}>
        <div className="flex items-center justify-between">
          <div className="text-right">
            <h1 className="text-2xl font-bold text-slate-800">الأدوار والصلاحيات</h1>
            <p className="text-sm text-slate-500 mt-1">
              الدور مجموعة صلاحيات تُعطى للموظف. تعديل الدور يسري فوراً على كل موظفيه.
            </p>
          </div>
          {canManageRoles && (
            <button
              onClick={() => setShowNew(true)}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95"
            >
              <Plus className="h-4 w-4" />دور جديد
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <div className="flex gap-5 items-start">

          {/* Roles sidebar */}
          <div className="w-64 shrink-0 rounded-2xl bg-white overflow-hidden sticky top-4 self-start border border-slate-100" style={{ boxShadow: SHADOW }}>
            {roles.map(r => (
              <button key={r.id}
                onClick={() => setActiveId(r.id)}
                className={cn(
                  "w-full flex flex-col items-start gap-1 px-5 py-4 text-right transition-all cursor-pointer border-b border-slate-100 last:border-0",
                  activeId === r.id
                    ? "bg-indigo-50 border-r-4 border-r-indigo-600"
                    : "hover:bg-slate-50"
                )}>
                <div className="flex items-center gap-2 w-full justify-between">
                  <span className={cn("text-sm font-bold", activeId === r.id ? "text-indigo-700" : "text-slate-800")}>
                    {r.name}
                  </span>
                  {r.is_system && (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 leading-none">
                      نظامي
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-500 font-medium">
                  {r.members_count ?? 0} موظف · {r.permissions.length} صلاحية
                </span>
              </button>
            ))}
          </div>

          {/* Permissions panel */}
          {active && (
            <div className="flex-1 min-w-0 rounded-2xl bg-white border border-slate-100" style={{ boxShadow: SHADOW }}>

              {/* Top bar */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50">
                <div className="text-right">
                  <h2 className="text-lg font-bold text-slate-800">{active.name}</h2>
                  <p className="text-sm text-slate-500 mt-0.5 font-medium">
                    {active.is_system ? "كل الصلاحيات" : `${active.members_count ?? 0} موظف`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-indigo-100 border border-indigo-200 px-4 py-1.5 text-xs font-bold text-indigo-700">
                    {activeCount} من {totalPerms} صلاحية
                  </span>
                  {canManageRoles && !active.is_system && (
                    <button
                      onClick={() => handleDelete(active.id)}
                      disabled={deletingId === active.id}
                      className="flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
                    >
                      {deletingId === active.id
                        ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        : <Trash2 className="h-3.5 w-3.5" />
                      }
                      حذف الدور
                    </button>
                  )}
                </div>
              </div>

              {/* Name field */}
              <div className="px-6 py-4 border-b border-slate-100">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 text-right">اسم الدور</label>
                    <input
                      type="text"
                      value={localName}
                      onChange={e => setLocalName(e.target.value)}
                      disabled={active.is_system || !canManageRoles}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:bg-white transition text-right disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>
                {active.is_system && (
                  <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 mt-3">
                    <Info className="h-4 w-4 text-slate-400 shrink-0" />
                    <p className="text-xs text-slate-500 text-right">دور نظامي لا يمكن تعديله أو حذفه.</p>
                  </div>
                )}
              </div>

              {/* Permission groups */}
              <div className="px-6 py-2 max-h-[calc(100vh-22rem)] overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-200">
                {PERMISSION_GROUPS.map(group => (
                  <PermGroup
                    key={group.key}
                    group={group}
                    checked={localPerms}
                    isSystem={active.is_system}
                    disabled={!canManageRoles}
                    onToggle={togglePerm}
                    onToggleAll={toggleAll}
                  />
                ))}
              </div>

              {/* Save footer */}
              {canManageRoles && !active.is_system && (
                <div className="flex items-center justify-start gap-3 px-6 py-4 border-t border-slate-100">
                  <button
                    onClick={handleSave}
                    disabled={!isDirty || updateRole.isPending}
                    className="flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-600 transition cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {updateRole.isPending
                      ? <Loader2 className="h-4 w-4 animate-spin" />
                      : null
                    }
                    حفظ التغييرات
                  </button>
                  <button
                    onClick={() => { setLocalPerms([...active.permissions]); setLocalName(active.name); }}
                    className="text-sm text-slate-400 hover:text-slate-600 transition cursor-pointer"
                  >
                    إلغاء
                  </button>
                  {updateRole.isError && (
                    <span className="text-xs text-red-500">
                      {updateRole.error instanceof Error ? updateRole.error.message : "حدث خطأ"}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {showNew && canManageRoles && (
        <NewRoleModal
          onClose={() => setShowNew(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  );
}
