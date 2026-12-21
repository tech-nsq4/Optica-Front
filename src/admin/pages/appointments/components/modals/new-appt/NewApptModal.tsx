import { X, Check, AlertCircle, Calendar, Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { TYPE_CONFIG } from "../../../constants";
import type { ApptType } from "../../../types";
import { todayLocalISO } from "../../../utils/dates";
import { BOOKABLE_TYPES } from "../../../utils/appointmentTypeMapping";
import { Backdrop } from "../../ui/Backdrop";
import { Field } from "../../ui/Field";
import { Dropdown } from "../../ui/Dropdown";
import { TimePicker } from "../../ui/TimePicker";
import { SEL, SCROLL, DATE_INPUT } from "../../ui/styles";
import { useNewApptForm, type NewApptModalProps } from "../../../hooks/useNewApptForm";
import { CustomerField } from "./CustomerField";
import { SlotsHint } from "./SlotsHint";

export type { NewApptModalProps };

export function NewApptModal(props: NewApptModalProps) {
  const {
    selectedC, setSelectedC,
    search, setSearch,
    dropdownOpen, setDropdownOpen,
    date, setDate,
    time, setPickedTime,
    type, setType,
    duration, setDuration,
    whatsapp, setWhatsapp,
    errorMsg,
    examinerId, setPickedExaminer,
    customers, customersQuery,
    slotsQuery, availableSlots,
    valid, isPending,
    handleSave,
  } = useNewApptForm(props);

  const { examiners, onClose } = props;

  return (
    <Backdrop onClose={isPending ? () => {} : onClose}>
      <div className="flex w-full max-h-[calc(100vh-2rem)] flex-col rounded-2xl bg-white shadow-2xl" dir="rtl">

        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-bold text-slate-800">حجز موعد</h2>
          <button
            onClick={onClose}
            disabled={isPending}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div dir="ltr" className={cn("min-h-0 flex-1 overflow-y-auto", SCROLL)}>
          <div dir="rtl" className="space-y-4 p-5">

            <CustomerField
              search={search}
              setSearch={setSearch}
              selectedC={selectedC}
              setSelectedC={setSelectedC}
              open={dropdownOpen}
              setOpen={setDropdownOpen}
              customers={customers}
              isLoading={customersQuery.isLoading}
            />

            <div className="grid grid-cols-2 gap-3">
              <Field label="نوع الموعد">
                <Dropdown
                  value={type}
                  onChange={v => setType(v as ApptType)}
                  options={BOOKABLE_TYPES.map(t => ({ value: t, label: TYPE_CONFIG[t].label }))}
                />
              </Field>
              <Field label="المدة">
                <Dropdown
                  value={String(duration)}
                  onChange={v => setDuration(Number(v))}
                  options={[15, 30, 45, 60].map(m => ({ value: String(m), label: `${m} دقيقة` }))}
                />
              </Field>
            </div>

            <Field label="الأخصائي">
              <Dropdown
                value={String(examinerId)}
                onChange={v => setPickedExaminer(Number(v))}
                placeholder="لا يوجد أخصائيين"
                disabled={examiners.length === 0}
                options={examiners.map(e => ({ value: String(e.id), label: e.name }))}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="التاريخ">
                <div className="relative">
                  <input
                    type="date"
                    value={date}
                    min={todayLocalISO()}
                    onChange={e => e.target.value && setDate(e.target.value)}
                    className={cn(SEL, DATE_INPUT, "cursor-pointer")}
                  />
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </Field>
              <Field label="الوقت">
                <TimePicker
                  value={time}
                  onChange={setPickedTime}
                  options={availableSlots}
                  disabled={availableSlots.length === 0}
                />
              </Field>
            </div>

            <SlotsHint slotsQuery={slotsQuery} availableSlots={availableSlots} />

            {errorMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <label
              onClick={() => setWhatsapp(v => !v)}
              className="group flex cursor-pointer select-none items-center gap-3"
            >
              <div className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition",
                whatsapp ? "border-indigo-600 bg-indigo-600" : "border-slate-300 group-hover:border-indigo-400"
              )}>
                {whatsapp && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
              </div>
              <span className="text-sm text-slate-700">تأكيد الآن وتذكير قبل الموعد بـ 3 ساعات</span>
            </label>

          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 px-5 py-4">
          <button
            onClick={handleSave}
            disabled={!valid || isPending}
            className={cn(
              "flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold transition active:scale-95",
              isPending
                ? "cursor-not-allowed bg-indigo-400 text-white"
                : valid
                  ? "cursor-pointer bg-indigo-700 text-white shadow-sm hover:bg-indigo-600"
                  : "cursor-not-allowed bg-slate-200 text-slate-400"
            )}
          >
            {isPending ? <><Loader2 className="h-4 w-4 animate-spin" />جاري الحفظ...</> : "حجز"}
          </button>
          <button
            onClick={onClose}
            disabled={isPending}
            className="cursor-pointer rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            إلغاء
          </button>
        </div>

      </div>
    </Backdrop>
  );
}
