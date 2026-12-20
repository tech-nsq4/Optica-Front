import { Users as UsersIcon, User, Phone, Mail, Info } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useSubscriber, useSubscriberUsage } from "@/super-admin/hooks/useSubscribers";
import { plural } from "@/shared/lib/format";
import { Card, CardHeader, InfoRow, Ltr } from "./ui";

const USERS: [string, string, string, string] = ["مستخدم واحد", "مستخدمان", "مستخدمين", "مستخدم"];

export function UsersTab({ subscriberId }: { subscriberId: number }) {
  const { data, isLoading } = useSubscriber(subscriberId);
  const usageQ = useSubscriberUsage(subscriberId);

  const s = data?.data.subscriber;
  const usage = usageQ.data?.data.usage.users;
  const used  = usage?.used ?? s?.users_count ?? 0;
  const limit = usage?.limit ?? 0;
  const unlimited = !limit;
  const pct  = unlimited ? 0 : Math.min(100, Math.round((used / limit) * 100));
  const bar  = pct >= 90 ? "bg-red-500" : pct >= 80 ? "bg-orange-400" : "bg-indigo-500";

  if (isLoading) {
    return (
      <Card className="flex items-center justify-center p-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="p-5">
        <CardHeader icon={UsersIcon} title="مستخدمو المحل" />
        <div className="flex items-end justify-between">
          <div>
            <p className="text-4xl font-extrabold text-slate-800">{used.toLocaleString("en-US")}</p>
            <p className="mt-1 text-sm text-slate-500">{used === 0 ? "لا يوجد مستخدمون" : plural(used, USERS).replace(/^\d+ /, "")}</p>
          </div>
          <div className="text-left">
            <p className="text-xs text-slate-400">حد الباقة</p>
            <p className="text-lg font-extrabold text-slate-700">{unlimited ? "∞" : limit.toLocaleString("en-US")}</p>
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
          {!unlimited && <div className={cn("h-full rounded-full transition-all", bar)} style={{ width: `${pct}%` }} />}
        </div>
        {!unlimited && <p className="mt-2 text-xs text-slate-400">تم استخدام {pct}% من الحد المسموح</p>}

        <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs leading-6 text-slate-500">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <span>قائمة المستخدمين التفصيلية غير متاحة من لوحة المنصة حالياً. للاطلاع عليها استخدم «الدخول للدعم» بصلاحية القراءة.</span>
        </div>
      </Card>

      {s && (
        <Card className="p-5">
          <CardHeader icon={User} title="حساب المالك" />
          <dl className="divide-y divide-slate-100">
            <InfoRow icon={User} label="الاسم">{s.owner.name}</InfoRow>
            <InfoRow icon={Phone} label="الجوال"><Ltr>{s.owner.phone}</Ltr></InfoRow>
            <InfoRow icon={Mail} label="البريد"><span className="break-all"><Ltr>{s.owner.email}</Ltr></span></InfoRow>
          </dl>
        </Card>
      )}
    </div>
  );
}