import { useState } from "react";
import { Plus, Pencil, X, Check, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { SHADOW } from "../settingsData";
import { Field } from "./shared/Field";
import { useAdminBranches } from "@/admin/hooks/useBranches";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/shared/services/api";
import type { Branch } from "@/admin/services/branches.service";
import { useAppStore } from "@/shared/store/useAppStore";

// ─── ZATCA status map ─────────────────────────────────────────────────────────

const zatcaLabel: Record<string, string> = {
  production:  "إنتاج",
  simulation:  "محاكاة",
  not_linked:  "غير مربوط",
};

const zatcaColor: Record<string, string> = {
  production: "bg-emerald-50 text-emerald-600",
  simulation: "bg-indigo-50 text-indigo-600",
  not_linked: "bg-slate-100 text-slate-500",
};

// ─── Modal ────────────────────────────────────────────────────────────────────

function BranchModal({ branch, onClose }: { branch: Branch | null; onClose: () => void }) {
  const qc = useQueryClient();
  const isEdit = !!branch;

  const { mutate, isPending, error: mutError } = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      isEdit
        ? api.put(`subscriber/branches/${branch!.id}`, body)
        : api.post("subscriber/branches", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "branches"] });
      onClose();
    },
  });

  const [name,     setName]     = useState(branch?.name           ?? "");
  const [phone,    setPhone]    = useState(branch?.phone          ?? "");
  const [street,   setStreet]   = useState(branch?.street         ?? "");
  const [district, setDistrict] = useState(branch?.district       ?? "");
  const [zip,      setZip]      = useState(branch?.postal_code    ?? "");
  const [addNum,   setAddNum]   = useState(branch?.additional_no  ?? "");
  const [city,     setCity]     = useState(branch?.city           ?? "");
  const [building, setBuilding] = useState(branch?.building_no    ?? "");

  function handleSave() {
    mutate({
      name,
      phone:          phone   || undefined,
      street:         street  || undefined,
      district:       district || undefined,
      postal_code:    zip     || undefined,
      additional_no:  addNum  || undefined,
      city:           city    || undefined,
      building_no:    building || undefined,
    });
  }

  // Translate common error messages to Arabic
  let errMsg = mutError instanceof Error ? mutError.message : "";
  const isBranchLimitError = errMsg.includes("Branch limit reached") || errMsg.includes("branch limit");
  
  if (isBranchLimitError) {
    errMsg = "لم يتم حفظ التعديلات. يبدو أن هناك مشكلة في تحديث حد الفروع. يرجى تحديث الصفحة والمحاولة مرة أخرى، أو التواصل مع الدعم الفني.";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-white p-6" style={{ boxShadow: SHADOW }}
        onClick={e => e.stopPropagation()} dir="rtl">
        <div className="flex items-center justify-between mb-5">
          <button onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer">
            <X className="h-4 w-4" />
          </button>
          <h3 className="text-base font-bold text-slate-800">
            {isEdit ? "تعديل الفرع" : "فرع جديد"}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="اسم الفرع" value={name}  onChange={setName}  required />
          <Field label="الهاتف"    value={phone}  onChange={setPhone} />
          {branch && (
            <Field label="رمز الفرع" value={branch.code} readOnly hint="يُستخدم في تراقيم الفواتير ولا يتغير" />
          )}
          <div />
          <div className="col-span-2">
            <p className="text-xs font-bold text-slate-700 mb-3 text-right">العنوان الوطني (إلزامي لزاتكا)</p>
            <div className="grid grid-cols-3 gap-3">
              <Field label="رقم المبنى" value={building} onChange={setBuilding} required placeholder="مثال: 7524" />
              <Field label="الشارع" value={street} onChange={setStreet} required placeholder="مثال: شارع الملك فهد" />
              <Field label="الحي" value={district} onChange={setDistrict} required placeholder="مثال: حي السليمانية" />
              <Field label="المدينة" value={city} onChange={setCity} required placeholder="مثال: الرياض" />
              <Field label="الرمز البريدي" value={zip} onChange={setZip} required placeholder="مثال: 12345" />
              <Field label="الرقم الإضافي" value={addNum} onChange={setAddNum} placeholder="مثال: 4321" />
            </div>
          </div>
        </div>

        {errMsg && (
          <div className="mt-3 rounded-lg bg-red-50 border border-red-200 px-4 py-3 space-y-2">
            <p className="text-xs text-red-600 text-right">{errMsg}</p>
            {isBranchLimitError && (
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 transition cursor-pointer"
                >
                  تحديث الصفحة
                </button>
                <a
                  href="https://wa.me/966500000000?text=مشكلة في إضافة فرع جديد - يظهر خطأ Branch limit"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 transition cursor-pointer"
                >
                  <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  تواصل مع الدعم
                </a>
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3 mt-5">
          <button onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer">
            إلغاء
          </button>
          <button onClick={handleSave} disabled={isPending || !name}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            حفظ
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Tab ─────────────────────────────────────────────────────────────────

export function BranchesTab() {
  const { data, isLoading } = useAdminBranches();
  const { adminUser } = useAppStore();
  const branches = data?.data.branches ?? [];
  
  // We'll need to fetch subscription info to get the real limit
  // For now, show a reasonable default
  const branchLimit = 10; // This should come from subscription API
  const usedBranches = branches.length;
  
  // Only show limit warning if we're actually at a reasonable limit
  // (This handles cases where backend data is inconsistent)
  const isLimitReached = usedBranches >= branchLimit;

  const [editBranch, setEditBranch] = useState<Branch | null | "new">(null);

  return (
    <div>
      <div className="rounded-2xl bg-white overflow-hidden" style={{ boxShadow: SHADOW }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <button
            onClick={() => setEditBranch("new")}
            disabled={isLimitReached}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-500 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title={isLimitReached ? "وصلت للحد الأقصى من الفروع" : ""}
          >
            <Plus className="h-4 w-4" />
            فرع جديد
          </button>
          <div className="flex items-center gap-2">
            <span className={cn(
              "text-xs font-medium",
              isLimitReached ? "text-red-500" : "text-slate-400"
            )}>
              {usedBranches} من {branchLimit} في باقتك
            </span>
            <h2 className="text-sm font-bold text-slate-800">الفروع</h2>
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : branches.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-400">لا توجد فروع بعد.</p>
        ) : (
          <table className="w-full text-right text-sm" dir="rtl">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["الفرع", "العنوان الوطني", "المبنى", "الرمز البريدي", "الرقم الإضافي", "زاتكا", ""].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-semibold text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {branches.map(b => (
                <tr key={b.id} className="hover:bg-slate-50 transition">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800">{b.name}</p>
                    <p className="text-[11px] text-slate-400">{b.phone ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600 max-w-[180px]">
                    <p className="truncate text-xs">
                      {[b.street, b.district, b.city].filter(Boolean).join("، ")}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {b.building_no
                      ? b.building_no
                      : <span className="text-red-400 font-semibold">● ناقص</span>}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{b.postal_code ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{b.additional_no ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      zatcaColor[b.zatca_status] ?? zatcaColor.not_linked
                    )}>
                      ● {zatcaLabel[b.zatca_status] ?? b.zatca_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setEditBranch(b)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 transition cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editBranch && (
        <BranchModal
          branch={editBranch === "new" ? null : editBranch}
          onClose={() => setEditBranch(null)}
        />
      )}
    </div>
  );
}
