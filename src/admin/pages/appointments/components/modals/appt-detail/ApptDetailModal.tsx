import { X, Calendar, Clock3, Phone } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { STATUS_CONFIG, TYPE_CONFIG } from "../../../constants";
import type { Appointment, ApptStatus } from "../../../types";
import type { ApiExaminer } from "@/admin/services/appointments.service";
import { Backdrop } from "../../ui/Backdrop";
import { InfoTile } from "./InfoTile";
import { ApptActions } from "./ApptActions";
import { SCROLL } from "../../ui/styles";

function formatTimeTo12Hour(time: string): string {
  const [hour24, minute] = time.split(":");
  const h = parseInt(hour24);
  const period = h >= 12 ? "م" : "ص";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${String(hour12).padStart(2, "0")}:${minute} ${period}`;
}

export interface ApptDetailModalProps {
  appt: Appointment;
  examiners: ApiExaminer[];
  onClose: () => void;
  onStatusChange: (id: string, status: ApptStatus) => void;
}

export function ApptDetailModal({ appt, examiners, onClose, onStatusChange }: ApptDetailModalProps) {
  const apiExaminer = examiners.find(e => String(e.id) === appt.doctorId);
  const doctorName = apiExaminer?.name ?? "—";
  const doctorAvatar = apiExaminer?.name?.trim()?.[0] ?? "؟";

  const cfg = STATUS_CONFIG[appt.status] ?? STATUS_CONFIG["confirmed"];
  const typeCfg = TYPE_CONFIG[appt.type] ?? TYPE_CONFIG["other"];
  const { Icon: TypeIcon } = typeCfg;

  function handleStatusChange(status: ApptStatus) {
    if (status === "cancelled" && !window.confirm("هل أنت متأكد من إلغاء الموعد؟")) return;
    onStatusChange(appt.id, status);
    onClose();
  }

  return (
    <Backdrop onClose={onClose}>
      <div className="flex w-full max-h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" dir="rtl">

        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-800">تفاصيل الموعد</h2>
          <button
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className={cn("min-h-0 flex-1 space-y-4 overflow-y-auto p-5", SCROLL)}>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={cn("flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold", cfg.color)}>
                <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
                {cfg.label}
              </span>
              {appt.isNew && !appt.viewedAt && (
                <span className="rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-bold text-white">
                  جديد
                </span>
              )}
            </div>
            <span dir="ltr" className="text-xs font-mono text-slate-300">#{appt.id}</span>
          </div>

          <div className="flex items-center justify-start gap-3 rounded-xl bg-slate-50 px-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
              {appt.customer?.[0] ?? "؟"}
            </div>
            <div className="min-w-0 flex-1 text-right">
              <p className="truncate font-bold text-slate-800">{appt.customer}</p>
              <p className="mt-0.5 flex items-center justify-start gap-1 text-xs text-slate-400">
                <Phone className="h-3 w-3 shrink-0" />
                <span dir="ltr">{appt.phone}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <InfoTile label="التاريخ" Icon={Calendar} value={appt.date} />
            <InfoTile label="الوقت" Icon={Clock3} value={formatTimeTo12Hour(appt.time)} />
            <InfoTile label="المدة" Icon={Clock3} value={`${appt.duration} دقيقة`} />

            <div className="rounded-xl border border-slate-100 px-3 py-2.5 text-right">
              <p className="mb-1 text-[10px] font-semibold text-slate-400">النوع</p>
              <div className="flex items-center justify-start gap-2">
                <div className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-lg", typeCfg.iconBg)}>
                  <TypeIcon className={cn("h-3.5 w-3.5", typeCfg.iconColor)} />
                </div>
                <span className="text-xs font-semibold text-slate-700">{typeCfg.label}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-start gap-3 rounded-xl border border-slate-100 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-sm font-bold text-white shadow-sm">
              {doctorAvatar}
            </div>
            <div className="min-w-0 text-right">
              <p className="text-[10px] font-semibold text-slate-400">الطبيب / الأخصائي</p>
              <p className="mt-0.5 truncate text-sm font-bold text-slate-700">{doctorName}</p>
            </div>
          </div>

          {appt.notes && (
            <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-right">
              <p className="mb-1 text-[10px] font-bold text-amber-600">ملاحظات</p>
              <p className="text-sm leading-relaxed text-slate-700">{appt.notes}</p>
            </div>
          )}

          <ApptActions currentStatus={appt.status} onStatusChange={handleStatusChange} />
        </div>

        <div className="flex shrink-0 justify-start border-t border-slate-100 px-5 py-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            إغلاق
          </button>
        </div>

      </div>
    </Backdrop>
  );
}
