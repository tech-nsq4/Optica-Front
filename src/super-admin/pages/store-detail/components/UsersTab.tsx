import { Users as UsersIcon } from "lucide-react";
import { useSubscriber } from "@/super-admin/hooks/useSubscribers";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

interface Props {
  subscriberId: number;
}

export function UsersTab({ subscriberId }: Props) {
  const { data, isLoading } = useSubscriber(subscriberId);
  const usersCount = data?.data.subscriber.users_count ?? 0;

  // Format plural properly in Arabic
  const getUsersLabel = (count: number) => {
    if (count === 0) return "0 مستخدمين";
    if (count === 1) return "مستخدم واحد";
    if (count === 2) return "مستخدمان";
    if (count >= 3 && count <= 10) return `${count} مستخدمين`;
    return `${count} مستخدم`;
  };

  if (isLoading) {
    return (
      <div className="card p-8 flex items-center justify-center" style={{ boxShadow: SHADOW }}>
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto mb-3" />
          <p className="text-sm text-slate-500">جارٍ التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-12 text-center" style={{ boxShadow: SHADOW }}>
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-50 mb-4">
        <UsersIcon className="h-8 w-8 text-indigo-500" strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-bold text-slate-800 mb-2">
        {getUsersLabel(usersCount)}
      </h3>
      <p className="text-sm text-slate-500 max-w-md mx-auto">
        تفاصيل المستخدمين متاحة قريباً. فريق المنصة يرى القائمة للدعم فقط ولا يعدّل صلاحيات المحل.
      </p>
    </div>
  );
}
