import { useState } from "react";
import { ChevronDown, Info, Loader2 } from "lucide-react";
import { useAnnouncements, useCreateAnnouncement } from "@/super-admin/hooks/useSettings";
import type { Announcement } from "@/super-admin/services/settings.service";

const SHADOW = "rgba(53, 55, 81, 0.06) 0px 6px 24px 0px";

const TYPE_OPTIONS: { value: Announcement["type"]; label: string }[] = [
  { value: "info",    label: "معلومة" },
  { value: "warning", label: "تحذير"  },
  { value: "error",   label: "خطأ"    },
];

function AnnounceBadge({ type }: { type: Announcement["type"] }) {
  const cls = {
    info:    "bg-blue-50 text-blue-600",
    warning: "bg-amber-50 text-amber-600",
    error:   "bg-red-50 text-red-600",
  }[type];
  const labels = { info: "معلومة", warning: "تحذير", error: "خطأ" };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {labels[type]}
    </span>
  );
}

export function AnnounceSettings() {
  const { data, isLoading } = useAnnouncements();
  const { mutate, isPending } = useCreateAnnouncement();

  const announcements = data?.data.announcements ?? [];

  const [text, setText] = useState("");
  const [type, setType] = useState<Announcement["type"]>("info");
  const [from, setFrom] = useState("");
  const [to,   setTo]   = useState("");

  function handlePublish() {
    if (!text.trim() || !from || !to) return;
    mutate(
      { message: text.trim(), type, starts_on: from, ends_on: to },
      {
        onSuccess: () => {
          setText("");
          setFrom("");
          setTo("");
          setType("info");
        },
      }
    );
  }

  return (
    <div className="space-y-4">

      {/* Form card */}
      <div className="card p-5" style={{ boxShadow: SHADOW }}>
        <div className="space-y-4">

          {/* Text */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 text-right">نص الإعلان</label>
            <textarea
              dir="rtl"
              rows={3}
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="اكتب نص الإعلان هنا…"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition resize-none"
            />
          </div>

          {/* Type + Dates */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500 text-right">النوع</label>
              <div className="relative">
                <select
                  dir="rtl"
                  value={type}
                  onChange={e => setType(e.target.value as Announcement["type"])}
                  className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition cursor-pointer"
                >
                  {TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500 text-right">من</label>
              <input
                type="date"
                dir="ltr"
                value={from}
                onChange={e => setFrom(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-500 text-right">إلى</label>
              <input
                type="date"
                dir="ltr"
                value={to}
                onChange={e => setTo(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 transition"
              />
            </div>
          </div>

          {/* Hint */}
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-100 px-3 py-2.5 text-xs text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
            يظهر كشريط أعلى لوحة التحكم لكل المحلات ويمكن المستخدم إخفاؤه.
          </div>
        </div>
      </div>

      <div className="flex justify-start">
        <button
          onClick={handlePublish}
          disabled={isPending || !text.trim() || !from || !to}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          نشر
        </button>
      </div>

      {/* Active announcements list */}
      {!isLoading && announcements.length > 0 && (
        <div className="card p-5" style={{ boxShadow: SHADOW }}>
          <h3 className="text-sm font-bold text-slate-800 text-right mb-3">الإعلانات الحالية</h3>
          <ul className="divide-y divide-slate-100" dir="rtl">
            {announcements.map(ann => (
              <li key={ann.id} className="py-3 space-y-1">
                <div className="flex items-center justify-between">
                  <AnnounceBadge type={ann.type} />
                  <span className="text-xs text-slate-400 font-mono">{ann.starts_on} → {ann.ends_on}</span>
                </div>
                <p className="text-sm text-slate-700">{ann.message}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
