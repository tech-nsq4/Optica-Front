import { useState } from "react";
import { Info, Megaphone, Inbox } from "lucide-react";
import { useAnnouncements, useCreateAnnouncement } from "@/super-admin/hooks/useSettings";
import type { Announcement } from "@/super-admin/services/settings.service";
import {
  SHADOW, Field, TextInput, SelectInput, StatusBadge, SaveBar, INPUT, PageLoading, PageError,
} from "./settingsUi";
import { cn } from "@/shared/lib/utils";

type AnnType = Announcement["type"];

const TYPE_OPTIONS: AnnType[] = ["info", "warning", "error"];
const TYPE_LABELS: Record<AnnType, string> = { info: "معلومة", warning: "تحذير", error: "خطأ" };
const TYPE_COLORS: Record<AnnType, "indigo" | "amber" | "red"> = {
  info: "indigo",
  warning: "amber",
  error: "red",
};

export function AnnounceSettings() {
  const { data, isLoading, isError, error } = useAnnouncements();
  const mutation = useCreateAnnouncement();

  const announcements = data?.data.announcements ?? [];

  const [text, setText] = useState("");
  const [type, setType] = useState<AnnType>("info");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [localError, setLocalError] = useState("");

  function handlePublish() {
    if (!text.trim()) return setLocalError("اكتب نص الإعلان.");
    if (!from || !to) return setLocalError("حدد تاريخ البداية والنهاية.");
    if (to < from) return setLocalError("تاريخ النهاية يجب أن يكون بعد تاريخ البداية.");
    setLocalError("");

    mutation.mutate(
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
    <div className="space-y-5">
      <div
        dir="rtl"
        className="rounded-2xl bg-white p-5 ring-1 ring-slate-100"
        style={{ boxShadow: SHADOW }}
      >
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Megaphone className="h-[18px] w-[18px]" />
          </span>
          <h3 className="text-sm font-bold text-slate-800">إعلان جديد</h3>
        </div>

        <div className="space-y-4">
          <Field label="نص الإعلان">
            <textarea
              dir="rtl"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="اكتب نص الإعلان هنا…"
              className={cn(INPUT, "resize-none")}
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="النوع">
              <SelectInput
                value={type}
                onChange={(v) => setType(v as AnnType)}
                options={TYPE_OPTIONS}
                labels={TYPE_LABELS}
              />
            </Field>
            <Field label="من">
              <TextInput type="date" dir="ltr" value={from} onChange={setFrom} />
            </Field>
            <Field label="إلى">
              <TextInput type="date" dir="ltr" value={to} min={from || undefined} onChange={setTo} />
            </Field>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500 ring-1 ring-slate-100">
            <Info className="h-4 w-4 shrink-0 text-indigo-400" />
            يظهر كشريط أعلى لوحة التحكم لكل المحلات ويمكن للمستخدم إخفاؤه.
          </div>

          <SaveBar
            label="نشر"
            successText="تم نشر الإعلان"
            onSave={handlePublish}
            mutation={mutation}
            localError={localError}
          />
        </div>
      </div>

      <div
        dir="rtl"
        className="rounded-2xl bg-white p-5 ring-1 ring-slate-100"
        style={{ boxShadow: SHADOW }}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-800">الإعلانات الحالية</h3>
          {announcements.length > 0 && (
            <span className="rounded-full bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-500 ring-1 ring-slate-100">
              {announcements.length}
            </span>
          )}
        </div>

        {isLoading ? (
          <PageLoading />
        ) : isError ? (
          <PageError error={error} />
        ) : announcements.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-50 text-slate-300 ring-8 ring-slate-50/60">
              <Inbox className="h-7 w-7" />
            </span>
            <p className="text-xs text-slate-400">لا توجد إعلانات</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {announcements.map((ann) => (
              <li
                key={ann.id}
                className="rounded-xl border border-slate-100 px-4 py-3 transition hover:bg-slate-50/60"
              >
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <StatusBadge label={TYPE_LABELS[ann.type]} color={TYPE_COLORS[ann.type]} />
                  <span dir="ltr" className="font-mono text-xs text-slate-400">
                    {ann.starts_on} → {ann.ends_on}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">{ann.message}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}