import { useState } from "react";
import { Pencil, KeyRound, CheckCircle2, Building, User, Phone, Mail, FileText, Landmark, MapPin, Clock } from "lucide-react";
import { useOwnerReset } from "@/super-admin/hooks/useSubscribers";
import { formatDateTime } from "@/shared/lib/format";
import { Button, Card, CardHeader, InfoRow, Ltr } from "./ui";

export interface StoreInfo {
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

export function StoreInfoCard({ subscriberId, info, onEdit }: Props) {
  const reset = useOwnerReset();
  const [confirming, setConfirming] = useState(false);
  const [banner, setBanner] = useState<{ name: string; expiresAt: string } | null>(null);

  function send() {
    setBanner(null);
    reset.mutate(subscriberId, {
      onSuccess: ({ data }) => {
        setConfirming(false);
        setBanner({ name: data.owner.name, expiresAt: data.expires_at });
      },
    });
  }

  return (
    <Card className="p-5">
      <CardHeader
        icon={Building}
        title="بيانات المنشأة"
        action={
          <button onClick={onEdit}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50">
            <Pencil className="h-3.5 w-3.5" />
            تعديل
          </button>
        }
      />

      <dl className="divide-y divide-slate-100">
        <InfoRow icon={User} label="المالك">{info.owner}</InfoRow>
        <InfoRow icon={Phone} label="الجوال"><Ltr>{info.phone}</Ltr></InfoRow>
        <InfoRow icon={Mail} label="البريد"><span className="break-all"><Ltr>{info.email}</Ltr></span></InfoRow>
        <InfoRow icon={FileText} label="الرقم الضريبي"><Ltr>{info.taxNumber}</Ltr></InfoRow>
        <InfoRow icon={Landmark} label="السجل التجاري"><Ltr>{info.commercialReg}</Ltr></InfoRow>
        <InfoRow icon={MapPin} label="المدينة">{info.city}</InfoRow>
        <InfoRow icon={Clock} label="آخر نشاط">{info.lastActive}</InfoRow>
      </dl>

      <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
        {!confirming ? (
          <Button icon={KeyRound} onClick={() => setConfirming(true)} className="w-full">
            إعادة تعيين كلمة مرور المالك
          </Button>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
            <p className="text-sm font-medium text-amber-800">
              سيتم إرسال رابط إعادة التعيين إلى المالك. هل تريد المتابعة؟
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Button variant="primary" loading={reset.isPending} onClick={send} className="!py-2">إرسال الرابط</Button>
              <Button onClick={() => setConfirming(false)} className="!py-2">إلغاء</Button>
            </div>
          </div>
        )}

        {banner && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              تم إرسال الرابط إلى <strong>{banner.name}</strong> — ينتهي {formatDateTime(banner.expiresAt)}
            </span>
          </div>
        )}

        {reset.isError && (
          <p className="text-xs text-red-500">
            {reset.error instanceof Error ? reset.error.message : "حدث خطأ أثناء الإرسال"}
          </p>
        )}
      </div>
    </Card>
  );
}