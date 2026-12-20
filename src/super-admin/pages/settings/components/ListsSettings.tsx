import { useState } from "react";
import { Plus, Pencil, Trash2, Loader2, X, Search, ShieldCheck, Layers, Inbox } from "lucide-react";
import {
  useInsurers, useCreateInsurer, useUpdateInsurer, useDeleteInsurer, useSettings,
} from "@/super-admin/hooks/useSettings";
import { useDebounce } from "@/shared/hooks/useDebounce";
import type { Insurer } from "@/super-admin/services/settings.service";
import { cn } from "@/shared/lib/utils";
import {
  SHADOW, HIDE_SCROLL, Field, TextInput, Toggle, getErrorMessage,
} from "./settingsUi";

// ─── Add / Edit modal ─────────────────────────────────────────────────────────

function InsurerModal({ initial, onClose }: { initial?: Insurer; onClose: () => void }) {
  const isEdit = !!initial;
  const create = useCreateInsurer();
  const update = useUpdateInsurer();

  const [name, setName] = useState(initial?.name ?? "");
  const [nameAr, setNameAr] = useState(initial?.name_ar ?? "");
  const [payerId, setPayerId] = useState(initial?.nphies_payer_id ?? "");
  const [active, setActive] = useState(initial?.is_active ?? true);
  const [sort, setSort] = useState(initial?.sort != null ? String(initial.sort) : "");
  const [localError, setLocalError] = useState("");

  const pending = create.isPending || update.isPending;
  const serverError = isEdit
    ? update.isError ? getErrorMessage(update.error) : ""
    : create.isError ? getErrorMessage(create.error) : "";

  function handleSubmit() {
    if (!name.trim() || !nameAr.trim() || !payerId.trim()) {
      setLocalError("يرجى تعبئة جميع الحقول المطلوبة.");
      return;
    }
    setLocalError("");

    const body = {
      name: name.trim(),
      name_ar: nameAr.trim(),
      nphies_payer_id: payerId.trim(),
      is_active: active,
      ...(sort ? { sort: Number(sort) } : {}),
    };

    if (isEdit && initial) update.mutate({ id: initial.id, body }, { onSuccess: onClose });
    else create.mutate(body, { onSuccess: onClose });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white p-6 ring-1 ring-slate-100"
        style={{ boxShadow: "rgba(53, 55, 81, 0.18) 0px 24px 60px -12px" }}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800">
            {isEdit ? "تعديل شركة تأمين" : "إضافة شركة تأمين"}
          </h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="الاسم بالعربي *">
              <TextInput value={nameAr} onChange={setNameAr} />
            </Field>
            <Field label="الاسم بالإنجليزي *">
              <TextInput value={name} onChange={setName} dir="ltr" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="رمز NPHIES Payer ID *">
              <TextInput value={payerId} onChange={setPayerId} dir="ltr" placeholder="INS-XXXX" className="font-mono" />
            </Field>
            <Field label="الترتيب">
              <TextInput value={sort} onChange={setSort} dir="ltr" type="number" min={1} />
            </Field>
          </div>

          <div className="rounded-xl bg-slate-50/70 p-1 ring-1 ring-slate-100">
            <Toggle checked={active} onChange={setActive} label="مفعّل" />
          </div>

          {(localError || serverError) && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-500">
              {localError || serverError}
            </p>
          )}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={pending}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-300/50 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? "حفظ" : "إضافة"}
          </button>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export function ListsSettings() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);

  const { data, isLoading, isError, error } = useInsurers({ active_only: false, q: debouncedSearch });
  const { data: settingsData } = useSettings();
  const deleteMutation = useDeleteInsurer();

  const insurers = data?.data.insurers ?? [];
  const totalCount = settingsData?.data.settings.reference.insurers_count;
  const activeCount = debouncedSearch ? null : insurers.filter((i) => i.is_active).length;

  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [editing, setEditing] = useState<Insurer | null>(null);

  const openAdd = () => { setEditing(null); setModal("add"); };
  const openEdit = (ins: Insurer) => { setEditing(ins); setModal("edit"); };
  const closeModal = () => { setModal(null); setEditing(null); };

  function handleDelete(ins: Insurer) {
    if (!window.confirm(`حذف شركة التأمين «${ins.name_ar}»؟`)) return;
    deleteMutation.mutate(ins.id);
  }

  const deletingId = deleteMutation.isPending ? deleteMutation.variables : null;

  return (
    <>
      {modal && (
        <InsurerModal initial={modal === "edit" && editing ? editing : undefined} onClose={closeModal} />
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Insurers */}
        <div
          dir="rtl"
          className="flex flex-col rounded-2xl bg-white p-5 ring-1 ring-slate-100 lg:col-span-2"
          style={{ boxShadow: SHADOW }}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <ShieldCheck className="h-[18px] w-[18px]" />
              </span>
              <h2 className="text-sm font-bold text-slate-800">شركات التأمين</h2>
            </div>
            <button
              onClick={openAdd}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-200/60 transition hover:brightness-110 active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" />
              إضافة
            </button>
          </div>

          <div className="mb-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition focus-within:border-indigo-300 focus-within:bg-white">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالاسم أو الرمز..."
              className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>

          {deleteMutation.isError && (
            <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-500">
              {getErrorMessage(deleteMutation.error)}
            </p>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-indigo-500">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : isError ? (
            <p className="py-10 text-center text-xs font-semibold text-red-500">{getErrorMessage(error)}</p>
          ) : insurers.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-300 ring-8 ring-slate-50/60">
                <Inbox className="h-7 w-7" />
              </span>
              <p className="text-xs text-slate-400">
                {debouncedSearch ? "لا توجد نتائج" : "لا توجد شركات تأمين بعد"}
              </p>
            </div>
          ) : (
            <ul className={cn("max-h-[440px] space-y-1 overflow-y-auto", HIDE_SCROLL)}>
              {insurers.map((ins) => {
                const busy = deletingId === ins.id;
                return (
                  <li
                    key={ins.id}
                    className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-slate-50"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xs font-bold text-indigo-600">
                      {ins.name_ar.slice(0, 2)}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-700">{ins.name_ar}</p>
                        {!ins.is_active && (
                          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                            موقوف
                          </span>
                        )}
                      </div>
                      <p dir="ltr" className="mt-0.5 truncate text-start font-mono text-[11px] text-slate-400">
                        {ins.nphies_payer_id}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        onClick={() => openEdit(ins)}
                        title="تعديل"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(ins)}
                        disabled={busy}
                        title="حذف"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Reference summary */}
        <div
          dir="rtl"
          className="h-fit rounded-2xl bg-white p-5 ring-1 ring-slate-100"
          style={{ boxShadow: SHADOW }}
        >
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Layers className="h-[18px] w-[18px]" />
            </span>
            <h2 className="text-sm font-bold text-slate-800">القوائم المرجعية</h2>
          </div>

          <p className="mb-4 text-xs leading-relaxed text-slate-400">
            قوائم مقترحة تظهر للمحلات عند إضافة شركة تأمين، ويقدر كل محل يضيف ما يخصه.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <Stat label="إجمالي الشركات" value={totalCount ?? (isLoading ? null : insurers.length)} tone="text-indigo-600" />
            <Stat label="المفعّلة" value={activeCount} tone="text-emerald-600" />
          </div>
        </div>
      </div>
    </>
  );
}

function Stat({ label, value, tone }: { label: string; value: number | null | undefined; tone: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 text-center ring-1 ring-slate-100">
      <p className={cn("text-xl font-extrabold", tone)}>
        {value === null ? (
          <span className="inline-block h-6 w-8 animate-pulse rounded bg-slate-200" />
        ) : (
          value ?? "—"
        )}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-400">{label}</p>
    </div>
  );
}