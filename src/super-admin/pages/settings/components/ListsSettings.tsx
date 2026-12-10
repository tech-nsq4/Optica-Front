import { useState } from "react";
import { Plus, Pencil, Trash2, Loader2, X, Check, Search, ShieldCheck, Layers } from "lucide-react";
import { useInsurers, useCreateInsurer, useUpdateInsurer, useDeleteInsurer, useSettings } from "@/super-admin/hooks/useSettings";
import { useDebounce } from "@/shared/hooks/useDebounce";
import type { Insurer } from "@/super-admin/services/settings.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

// ─── Add / Edit Modal ─────────────────────────────────────────────────────────

interface InsurerModalProps {
  initial?: Insurer;
  onClose: () => void;
}

function InsurerModal({ initial, onClose }: InsurerModalProps) {
  const isEdit = !!initial;
  const { mutate: create, isPending: creating, error: createError } = useCreateInsurer();
  const { mutate: update, isPending: updating, error: updateError } = useUpdateInsurer();

  const [name,    setName]    = useState(initial?.name    ?? "");
  const [nameAr,  setNameAr]  = useState(initial?.name_ar ?? "");
  const [payerId, setPayerId] = useState(initial?.nphies_payer_id ?? "");
  const [active,  setActive]  = useState(initial?.is_active ?? true);
  const [sort,    setSort]    = useState(String(initial?.sort ?? ""));
  const [localError, setLocalError] = useState("");

  const isPending = creating || updating;
  const serverError = isEdit
    ? (updateError as Error | null)?.message
    : (createError as Error | null)?.message;

  function handleSubmit() {
    if (!name.trim() || !nameAr.trim() || !payerId.trim()) {
      setLocalError("يرجى تعبئة جميع الحقول المطلوبة.");
      return;
    }
    setLocalError("");
    const body = {
      name:            name.trim(),
      name_ar:         nameAr.trim(),
      nphies_payer_id: payerId.trim(),
      is_active:       active,
      ...(sort ? { sort: Number(sort) } : {}),
    };
    if (isEdit) {
      update({ id: initial!.id, body }, { onSuccess: onClose });
    } else {
      create(body, { onSuccess: onClose });
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" dir="rtl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800">
            {isEdit ? "تعديل شركة تأمين" : "إضافة شركة تأمين"}
          </h2>
          <button onClick={onClose} className="cursor-pointer text-slate-400 transition hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">الاسم بالعربي <span className="text-red-400">*</span></label>
              <input
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-indigo-400"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">الاسم بالإنجليزي <span className="text-red-400">*</span></label>
              <input
                dir="ltr"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">رمز NPHIES Payer ID <span className="text-red-400">*</span></label>
              <input
                dir="ltr"
                value={payerId}
                onChange={(e) => setPayerId(e.target.value)}
                placeholder="INS-XXXX"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono outline-none transition focus:border-indigo-400"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500">الترتيب</label>
              <input
                dir="ltr"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                type="number"
                min={1}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-indigo-400"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActive((v) => !v)}
            className="flex cursor-pointer items-center gap-2 group"
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded border-2 transition ${
                active
                  ? "border-indigo-500 bg-indigo-500"
                  : "border-slate-300 bg-white group-hover:border-indigo-300"
              }`}
            >
              {active && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
            </span>
            <span className="text-sm text-slate-600">مفعّل</span>
          </button>

          {(localError || serverError) && (
            <p className="text-xs text-red-500">{localError || serverError}</p>
          )}
        </div>

        <div className="mt-5 flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? "حفظ" : "إضافة"}
          </button>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 px-5 py-2 text-sm text-slate-600 transition hover:bg-slate-50"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ListsSettings() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);

  const { data, isLoading } = useInsurers({ active_only: false, q: debouncedSearch });
  const { data: settingsData } = useSettings();
  const { mutate: deleteInsurer, isPending: deleting, variables: deletingId } = useDeleteInsurer();

  const insurers = data?.data.insurers ?? [];
  const insurersCount = settingsData?.data.settings.reference.insurers_count;

  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [editing, setEditing] = useState<Insurer | null>(null);

  function openAdd()          { setEditing(null);  setModal("add"); }
  function openEdit(ins: Insurer) { setEditing(ins); setModal("edit"); }
  function closeModal()       { setModal(null); setEditing(null); }

  return (
    <>
      {modal && (
        <InsurerModal
          initial={modal === "edit" && editing ? editing : undefined}
          onClose={closeModal}
        />
      )}

      <div className="grid grid-cols-2 gap-4">

        {/* ── شركات التأمين ──────────────────────────────────────────── */}
        <div className="card flex flex-col bg-white p-5" dir="rtl" style={{ boxShadow: SHADOW }}>
          {/* Header */}
          <div className="mb-3 flex items-center justify-between">
               <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-indigo-400" />
              <h2 className="text-sm font-bold text-slate-800">شركات التأمين</h2>
            </div>
            <button
              onClick={openAdd}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500"
            >
                            إضافة

              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Search */}
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 focus-within:border-indigo-300 transition">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
              dir="rtl"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث..."
              className="w-full bg-transparent text-sm text-slate-700 placeholder:text-slate-300 outline-none"
            />
          </div>

          {/* List */}
          {isLoading ? (
            <div className="flex flex-1 items-center justify-center py-8 text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : insurers.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              {debouncedSearch ? "لا توجد نتائج" : "لا توجد شركات تأمين بعد."}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {insurers.map((ins) => (
                <li
                  key={ins.id}
                  className="group flex items-center justify-between rounded-lg px-2 py-2.5 transition hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2 opacity-0 transition group-hover:opacity-100">
                    <button
                      onClick={() => openEdit(ins)}
                      className="cursor-pointer p-1 text-slate-400 transition hover:text-indigo-500"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deleteInsurer(ins.id)}
                      disabled={deleting && deletingId === ins.id}
                      className="cursor-pointer p-1 text-slate-400 transition hover:text-red-500 disabled:opacity-50"
                    >
                      {deleting && deletingId === ins.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="flex flex-col items-end gap-0.5 flex-1 text-right">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-700">{ins.name_ar}</span>
                      {!ins.is_active && (
                        <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-400">
                          موقوف
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs text-slate-400">{ins.nphies_payer_id}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ── الماركات والمعامل الشائعة ───────────────────────────────── */}
        <div className="card bg-white p-5"  style={{ boxShadow: SHADOW }}>
          <div className="mb-4 flex items-center gap-2" style={{flexDirection: "row-reverse", justifyContent: "flex-end"}}>
            <h2 className="text-sm font-bold text-slate-800">الماركات والمعامل الشائعة</h2>
            <Layers className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mb-4 text-xs leading-relaxed text-slate-400">
            قائمة مقترحة بدأير للمحلات عند إضافة صنف أو معمل. ويستطرق كل محل إضافة ما يخصه.
          </p>

          {/* Stats from API reference count */}
          <div className="grid grid-cols-3 gap-3">
            <StatCard
              label="شركة تأمين"
              value={
                insurersCount !== undefined
                  ? insurersCount
                  : isLoading
                  ? null
                  : insurers.length
              }
              color="text-indigo-600"
            />
            <StatCard label="ماركة إطارات" value={214} color="text-slate-600" />
            <StatCard label="معمل عدسات" value={9} color="text-slate-600" />
          </div>

          <p className="mt-4 text-[11px] text-slate-300">
            تُضبط قوائم الماركات والمعامل من إعدادات كل محل على حدة.
          </p>
        </div>

      </div>
    </>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number | null;
  color: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 text-center">
      <p className={`text-xl font-bold ${color}`}>
        {value === null ? (
          <span className="inline-block h-6 w-8 animate-pulse rounded bg-slate-200" />
        ) : (
          value
        )}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-400">{label}</p>
    </div>
  );
}
