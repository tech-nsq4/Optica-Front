import { useState } from "react";
import { Pencil, RotateCcw, CheckCircle2, Loader2 } from "lucide-react";
import { useOwnerReset } from "@/super-admin/hooks/useSubscribers";

interface StoreInfo {
  owner: string;
  phone: string;
  email: string;
  taxNumber: string;
  commercialReg: string;
  city: string;
  lastActive: string;
}

interface Props {
  subscriberId: number;
  info: StoreInfo;
  onEdit: () => void;
}

function formatExpiry(iso: string): string {
  return new Date(iso).toLocaleString("ar-SA", {
    year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export function StoreInfoCard({ subscriberId, info, onEdit }: Props) {
  const ownerReset = useOwnerReset();
  const [resetBanner, setResetBanner] = useState<{
    name: string;
    expiresAt: string;
  } | null>(null);

  function handleReset() {
    setResetBanner(null);
    ownerReset.mutate(subscriberId, {
      onSuccess: (data) => {
        setResetBanner({
          name:      data.data.owner.name,
          expiresAt: data.data.expires_at,
        });
      },
    });
  }

  const rows = [
    { label: "المالك",         value: `${info.owner} · ${info.phone}` },
    { label: "البريد",         value: info.email },
    { label: "الرقم الضريبي", value: info.taxNumber },
    { label: "السجل التجاري", value: info.commercialReg },
    { label: "المدينة",       value: info.city },
    { label: "آخر نشاط",     value: info.lastActive },
  ];

  return (
    <div className="card p-5" style={{ boxShadow: "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px" }}>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onEdit}
          className="flex items-center gap-1.5 text-xs font-medium text-indigo-500 hover:text-indigo-600 transition cursor-pointer"
        >
          <Pencil className="h-3.5 w-3.5" />
          تعديل
        </button>
        <h2 className="text-sm font-bold text-slate-700">بيانات المنشأة</h2>
      </div>

      <dl className="space-y-3">
        {rows.map(row => (
          <div key={row.label} className="grid grid-cols-2 items-center">
            <span className="text-xs font-medium text-slate-400 text-right">{row.label}</span>
            <span className="text-sm text-slate-700 text-left">{row.value}</span>
          </div>
        ))}
      </dl>

      <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
        <button
          onClick={handleReset}
          disabled={ownerReset.isPending}
          className="flex items-center gap-2 text-xs font-medium text-indigo-500 hover:text-indigo-600 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {ownerReset.isPending
            ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
            : <RotateCcw className="h-3.5 w-3.5" />
          }
          إعادة تعيين كلمة مرور المالك
        </button>

        {resetBanner && (
          <div className="flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              تم إرسال رابط لـ <strong>{resetBanner.name}</strong>
              {" · "}ينتهي {formatExpiry(resetBanner.expiresAt)}
            </span>
          </div>
        )}

        {ownerReset.isError && (
          <p className="text-xs text-red-500">
            {ownerReset.error instanceof Error
              ? ownerReset.error.message
              : "حدث خطأ أثناء الإرسال"}
          </p>
        )}
      </div>
    </div>
  );
}
