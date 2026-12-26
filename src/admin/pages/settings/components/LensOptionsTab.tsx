import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus, Pencil, X, Check, Loader2, GripVertical, Glasses, Layers,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "../settingsData";
import {
  useLensOptions,
  useCreateLensOption,
  useUpdateLensOption,
  useDeleteLensOption,
} from "@/admin/hooks/useLensOptions";
import type { LensOption, LensOptionKind } from "@/admin/services/lensOptions.service";

const KIND_TABS: { kind: LensOptionKind; label: string; addLabel: string; empty: string }[] = [
  {
    kind: "lens_type",
    label: "أنواع العدسات",
    addLabel: "نوع عدسة جديد",
    empty: "لا توجد أنواع عدسات بعد.",
  },
  {
    kind: "coating",
    label: "الطلاءات والإضافات",
    addLabel: "طلاء جديد",
    empty: "لا توجد طلاءات بعد.",
  },
];

interface Props {
  kind: LensOptionKind;
}

/**
 * إدارة قائمة واحدة (أنواع العدسات أو الطلاءات).
 * القائمة الكاملة بتتباع من GET /lens-options بدون active_only،
 * والتعديل بيتزامن مع نقطة البيع عبر invalidateQueries(['lens-options']).
 */
function KindList({ kind }: Props) {
  const { data, isLoading } = useLensOptions({ kind });
  const createMut = useCreateLensOption();
  const updateMut = useUpdateLensOption();
  const deleteMut = useDeleteLensOption();

  const options = useMemo(
    () =>
      [...(data?.data.lens_types ?? []), ...(data?.data.coatings ?? [])]
        .filter(o => o.kind === kind)
        .sort((a, b) => a.sort - b.sort || a.id - b.id),
    [data, kind]
  );

  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // ترتيب محلي للسحب والإفلات، بيتزامن مع بيانات السيرفر
  const [localOrder, setLocalOrder] = useState<LensOption[]>(options);
  const dragId = useRef<number | null>(null);
  useEffect(() => setLocalOrder(options), [options]);

  const createErr = createMut.error instanceof Error ? createMut.error.message : "";
  const updateErr = updateMut.error instanceof Error ? updateMut.error.message : "";

  function handleAdd() {
    const name = newName.trim();
    if (!name || createMut.isPending) return;
    createMut.mutate(
      { kind, name },
      { onSuccess: () => setNewName("") } // الافتراضي is_active: true وآخر القائمة
    );
  }

  function startEdit(o: LensOption) {
    setEditingId(o.id);
    setEditName(o.name);
  }

  function saveEdit(id: number) {
    const name = editName.trim();
    if (!name || updateMut.isPending) return;
    updateMut.mutate(
      { id, payload: { name } },
      { onSuccess: () => setEditingId(null) }
    );
  }

  function toggleActive(o: LensOption) {
    updateMut.mutate({ id: o.id, payload: { is_active: !o.is_active } });
  }

  function handleDelete(id: number) {
    if (!confirm("هل تريد حذف هذا الاختيار؟ الطلبات القديمة لن تتأثر لأن الاسم محفوظ عليها.")) return;
    setDeletingId(id);
    deleteMut.mutate(id, { onSettled: () => setDeletingId(null) });
  }

  function handleDrop(targetId: number) {
    const fromId = dragId.current;
    dragId.current = null;
    if (!fromId || fromId === targetId) return;

    const from = localOrder.findIndex(o => o.id === fromId);
    const to = localOrder.findIndex(o => o.id === targetId);
    if (from < 0 || to < 0) return;

    const next = [...localOrder];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setLocalOrder(next);

    // نحدث sort لكل عنصر اتغير مركزه (1-based زي ترتيب السيرفر)
    next.forEach((o, idx) => {
      if (o.sort !== idx + 1) {
        updateMut.mutate({ id: o.id, payload: { sort: idx + 1 } });
      }
    });
  }

  return (
    <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>
      {/* Header + إضافة */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <button
          onClick={handleAdd}
          disabled={!newName.trim() || createMut.isPending}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-indigo-500 cursor-pointer disabled:opacity-60"
        >
          {createMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          إضافة
        </button>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <input
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAdd()}
            maxLength={80}
            placeholder={
              kind === "lens_type"
                ? "مثال: ثلاثية الرؤية"
                : "مثال: طبقة كارهة للماء"
            }
            className="w-full max-w-xs rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 outline-none transition bg-white text-right hover:border-slate-300 focus:border-indigo-400"
          />
          <span className="shrink-0 text-xs text-slate-400">{options.length} عنصر</span>
        </div>
      </div>

      {createErr && <p className="px-6 pt-3 text-xs text-red-500 text-right">{createErr}</p>}
      {updateErr && <p className="px-6 pt-3 text-xs text-red-500 text-right">{updateErr}</p>}

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : localOrder.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-400">
          {kind === "lens_type" ? <Glasses className="h-8 w-8 opacity-30" /> : <Layers className="h-8 w-8 opacity-30" />}
          <p className="text-sm">{KIND_TABS.find(t => t.kind === kind)?.empty}</p>
        </div>
      ) : (
        <table className="w-full text-right text-sm" dir="rtl">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              {["", "الاسم", "الحالة", "الترتيب", ""].map((h, i) => (
                <th key={i} className="px-5 py-3 text-xs font-semibold text-slate-400">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {localOrder.map(o => (
              <tr
                key={o.id}
                draggable
                onDragStart={() => (dragId.current = o.id)}
                onDragOver={e => e.preventDefault()}
                onDrop={() => handleDrop(o.id)}
                className="hover:bg-slate-50 transition"
              >
                <td className="w-8 px-3 py-3 text-slate-300">
                  <GripVertical className="h-4 w-4 cursor-grab" aria-hidden="true" />
                </td>

                {/* الاسم — تعديل مباشر inline */}
                <td className="px-5 py-3 font-semibold text-slate-800">
                  {editingId === o.id ? (
                    <span className="flex items-center gap-2">
                      <input
                        autoFocus
                        value={editName}
                        maxLength={80}
                        onChange={e => setEditName(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === "Enter") saveEdit(o.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="w-56 rounded-lg border border-indigo-300 px-3 py-1.5 text-sm text-slate-800 outline-none text-right"
                      />
                      <button
                        onClick={() => saveEdit(o.id)}
                        disabled={updateMut.isPending}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-white transition hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
                        aria-label="حفظ"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 cursor-pointer"
                        aria-label="إلغاء"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ) : (
                    <span className={cn(!o.is_active && "text-slate-400")}>{o.name}</span>
                  )}
                </td>

                {/* التفعيل — يخفي الاختيار من نقطة البيع بدون حذف */}
                <td className="px-5 py-3">
                  <button
                    onClick={() => toggleActive(o)}
                    disabled={updateMut.isPending}
                    className="relative h-6 w-11 rounded-full transition cursor-pointer disabled:opacity-50"
                    style={{ background: o.is_active ? "#4f46e5" : "#e2e8f0" }}
                    role="switch"
                    aria-checked={o.is_active}
                    aria-label={o.is_active ? "نشط" : "معطّل"}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
                        o.is_active ? "translate-x-5" : "translate-x-0.5"
                      )}
                    />
                  </button>
                  <span className="ms-3 align-middle text-[11px] text-slate-400">
                    {o.is_active ? "يظهر في نقطة البيع" : "معطّل"}
                  </span>
                </td>

                <td className="px-5 py-3 text-xs text-slate-400 tabular-nums">{o.sort}</td>

                {/* حذف + تعديل الاسم */}
                <td className="px-5 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <button
                      onClick={() => startEdit(o)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 cursor-pointer"
                      aria-label="تعديل الاسم"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(o.id)}
                      disabled={deletingId === o.id}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-500 cursor-pointer disabled:opacity-40"
                      aria-label="حذف"
                    >
                      {deletingId === o.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <X className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export function LensOptionsTab() {
  const [kind, setKind] = useState<LensOptionKind>("lens_type");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-start gap-2 rounded-2xl bg-white p-1.5" style={{ boxShadow: SHADOW }}>
        {KIND_TABS.map(t => (
          <button
            key={t.kind}
            onClick={() => setKind(t.kind)}
            className={cn(
              "rounded-xl px-5 py-2 text-sm font-semibold transition cursor-pointer",
              kind === t.kind
                ? "bg-indigo-600 text-white"
                : "text-slate-500 hover:bg-slate-50"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-slate-400 text-right">
        الطلبات القديمة تعرض الأسماء المحفوظة عليها وقت البيع؛ تعطيل الاختيار يخفيه من نقطة البيع دون حذفه.
      </p>

      <KindList kind={kind} />
    </div>
  );
}
