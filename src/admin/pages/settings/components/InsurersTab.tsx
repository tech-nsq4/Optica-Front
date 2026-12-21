import { useState } from "react";
import { Plus, Pencil, X, Check, Loader2, ShieldCheck } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "../settingsData";
import { Field } from "./shared/Field";
import { Toggle } from "./shared/Toggle";
import {
  useAdminInsurers,
  useCreateInsurer,
  useUpdateInsurer,
  useDeleteInsurer,
} from "@/admin/hooks/useInsurers";
import type { Insurer } from "@/admin/services/insurers.service";

// ─── Modal (إضافة / تعديل) ────────────────────────────────────────────────────

function InsurerModal({
  insurer,
  onClose,
}: {
  insurer: Insurer | null;
  onClose: () => void;
}) {
  const isEdit = !!insurer;

  const [name,       setName]       = useState(insurer?.name            ?? "");
  const [nameAr,     setNameAr]     = useState(insurer?.name_ar        ?? "");
  const [payerId,    setPayerId]    = useState(insurer?.nphies_payer_id ?? "");
  const [sort,       setSort]       = useState(String(insurer?.sort     ?? 1));
  const [isActive,   setIsActive]   = useState(insurer?.is_active      ?? true);

  const createMut = useCreateInsurer();
  const updateMut = useUpdateInsurer(insurer?.id ?? 0);

  const isPending = createMut.isPending || updateMut.isPending;
  const error     = createMut.error     || updateMut.error;
  const errMsg    = error instanceof Error ? error.message : "";

  function handleSave() {
    const payload = {
      name: name.trim(),
      name_ar: nameAr.trim(),
      nphies_payer_id: payerId.trim() || undefined,
      sort: Number(sort) || 1,
      is_active: isActive,
    };
    if (isEdit) {
      updateMut.mutate(payload, { onSuccess: onClose });
    } else {
      createMut.mutate(payload, { onSuccess: onClose });
    }
  }

  const valid = name.trim() && nameAr.trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6"
        style={{ boxShadow: SHADOW }}
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          <h3 className="text-base font-bold text-slate-800">
            {isEdit ? "تعديل شركة التأمين" : "شركة تأمين جديدة"}
          </h3>
        </div>

        {/* Fields */}
        <div className="space-y-4">
          <Field
            label="الاسم بالإنجليزية"
            value={name}
            onChange={setName}
            placeholder="Bupa Arabia"
            required
          />
          <Field
            label="الاسم بالعربية"
            value={nameAr}
            onChange={setNameAr}
            placeholder="بوبا العربية"
            required
          />
          <div className="grid grid-cols-[1fr_100px] gap-3">
            <Field
              label="معرّف NPHIES"
              value={payerId}
              onChange={setPayerId}
              placeholder="INS-BUPA"
              hint="يُستخدم في الربط مع نفايات (NPHIES)"
            />
            <Field
              label="الترتيب"
              value={sort}
              onChange={setSort}
            />
          </div>
          <div className="flex items-center justify-between">
            <Toggle checked={isActive} onChange={() => setIsActive(v => !v)} />
            <span className="text-sm text-slate-700">نشطة</span>
          </div>
        </div>

        {errMsg && (
          <p className="mt-3 text-xs text-red-500 text-right">{errMsg}</p>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-5">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            إلغاء
          </button>
          <button
            onClick={handleSave}
            disabled={isPending || !valid}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            حفظ
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Tab ─────────────────────────────────────────────────────────────────

export function InsurersTab() {
  const { data, isLoading } = useAdminInsurers();
  const insurers = data?.data.insurers ?? [];

  const deleteMut = useDeleteInsurer();

  const [modal,      setModal]      = useState<Insurer | null | "new">(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  function handleDelete(id: number) {
    setDeletingId(id);
    deleteMut.mutate(id, { onSettled: () => setDeletingId(null) });
  }

  return (
    <div>
      <div
        className="rounded-2xl bg-white overflow-hidden"
        style={{ boxShadow: SHADOW }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <button
            onClick={() => setModal("new")}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            شركة تأمين جديدة
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">{insurers.length} شركة</span>
            <h2 className="text-sm font-bold text-slate-800">شركات التأمين</h2>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : insurers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
            <ShieldCheck className="h-8 w-8 opacity-30" />
            <p className="text-sm">لا توجد شركات تأمين بعد.</p>
          </div>
        ) : (
          <table className="w-full text-right text-sm" dir="rtl">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["#", "الشركة", "معرّف NPHIES", "الحالة", "الترتيب", ""].map(h => (
                  <th
                    key={h}
                    className="px-5 py-3 text-xs font-semibold text-slate-400"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {insurers.map(ins => (
                <tr key={ins.id} className="hover:bg-slate-50 transition">
                  {/* ID */}
                  <td className="px-5 py-3 text-xs text-slate-400">
                    {ins.id}
                  </td>

                  {/* Name (ar + en) */}
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-800">
                      {ins.name_ar || ins.name}
                    </p>
                    {ins.name && ins.name_ar && (
                      <p className="text-[11px] text-slate-400" dir="ltr">
                        {ins.name}
                      </p>
                    )}
                  </td>

                  {/* NPHIES Payer ID */}
                  <td className="px-5 py-3">
                    {ins.nphies_payer_id ? (
                      <span
                        dir="ltr"
                        className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-600"
                      >
                        {ins.nphies_payer_id}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-300">—</span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        ins.is_active
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-slate-100 text-slate-400"
                      )}
                    >
                      ● {ins.is_active ? "نشطة" : "موقوفة"}
                    </span>
                  </td>

                  {/* Sort */}
                  <td className="px-5 py-3 text-xs text-slate-400">
                    {ins.sort}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      {/* Edit */}
                      <button
                        onClick={() => setModal(ins)}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(ins.id)}
                        disabled={deletingId === ins.id}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-500 transition cursor-pointer disabled:opacity-40"
                      >
                        {deletingId === ins.id ? (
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

      {/* Modal */}
      {modal && (
        <InsurerModal
          insurer={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
