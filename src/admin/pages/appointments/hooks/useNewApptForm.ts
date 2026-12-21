import { useState, useEffect } from "react";
import { useAppStore } from "@/shared/store/useAppStore";
import { TIME_SLOTS } from "../constants";
import type { Appointment, ApptType } from "../types";
import { useCreateAppointment, useAppointmentSlots } from "@/admin/hooks/useAppointments";
import { useCustomers } from "@/admin/hooks/useCustomers";
import type { ApiExaminer } from "@/admin/services/appointments.service";
import { mapApiAppt } from "../utils/mapApiAppt";
import { todayLocalISO } from "../utils/dates";
import { localTypeToApi } from "../utils/appointmentTypeMapping";

export const BOOK_SLOTS = TIME_SLOTS.filter(t => {
  const h = parseInt(t.split(":")[0]);
  return h >= 9 && h < 20;
});

export interface PickedCustomer { id: number; name: string; phone: string }

export interface NewApptModalProps {
  defaultDate?: string;
  defaultTime?: string;
  examiners:    ApiExaminer[];
  branchId:     number;
  onClose:      () => void;
  onSave:       (a: Appointment) => void;
}

export type UseNewApptFormProps = NewApptModalProps;

export function useNewApptForm({
  defaultDate, defaultTime, examiners, branchId, onClose, onSave,
}: UseNewApptFormProps) {
  const adminUser         = useAppStore(s => s.adminUser);
  const effectiveBranchId = adminUser?.default_branch_id ?? branchId;

  const [selectedC,      setSelectedC]      = useState<PickedCustomer | null>(null);
  const [search,         setSearch]         = useState("");
  const [debounced,      setDebounced]      = useState("");
  const [dropdownOpen,   setDropdownOpen]   = useState(false);
  const [date,           setDate]           = useState(defaultDate ?? todayLocalISO());
  const [pickedTime,     setPickedTime]     = useState(defaultTime ?? BOOK_SLOTS[0]);
  const [type,           setType]           = useState<ApptType>("eye-exam");
  const [duration,       setDuration]       = useState(30);
  const [whatsapp,       setWhatsapp]       = useState(true);
  const [errorMsg,       setErrorMsg]       = useState<string | null>(null);
  const [pickedExaminer, setPickedExaminer] = useState<number | null>(null);

  const examinerId =
    pickedExaminer !== null && examiners.some(e => e.id === pickedExaminer)
      ? pickedExaminer
      : (examiners[0]?.id ?? 0);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const customersQuery = useCustomers({ q: debounced || undefined, per_page: 50 });
  const customers      = customersQuery.data?.data?.customers ?? [];
  const slotsQuery     = useAppointmentSlots(examinerId, date);
  const rawSlots       = slotsQuery.data?.data?.slots ?? [];

  const availableSlots: string[] = slotsQuery.isSuccess
    ? rawSlots
        .map(s => {
          const val = typeof s === "string" ? s : s.starts_at;
          return val.includes("T") ? val.split("T")[1].slice(0, 5) : val;
        })
        .filter(Boolean)
    : BOOK_SLOTS;

  const time  = availableSlots.includes(pickedTime) ? pickedTime : (availableSlots[0] ?? "");
  const valid = !!selectedC && !!date && availableSlots.includes(time) && examinerId > 0;

  const createAppt = useCreateAppointment();

  function handleSave() {
    if (!valid || !selectedC) return;
    setErrorMsg(null);
    
    const apiType = localTypeToApi(type);
    if (!apiType) {
      setErrorMsg("نوع الموعد غير مدعوم");
      return;
    }
    
    createAppt.mutate(
      {
        customer_id:  selectedC.id,
        examiner_id:  examinerId,
        branch_id:    effectiveBranchId,
        starts_at:    `${date} ${time}`,
        duration_min: duration,
        type:         apiType,
      },
      {
        onSuccess: (res) => {
          const mapped = mapApiAppt(res.data.appointment);
          onSave({
            ...mapped,
            customer: mapped.customer === "—" ? selectedC.name  : mapped.customer,
            phone:    mapped.phone    === ""  ? selectedC.phone : mapped.phone,
            date:     mapped.date  || date,
            time:     mapped.time  || time,
            type,
            doctorId: String(examinerId),
          });
          onClose();
        },
        onError: (err: unknown) => {
          setErrorMsg(err instanceof Error ? err.message : "حدث خطأ، حاول مرة أخرى");
        },
      }
    );
  }

  return {
    selectedC, setSelectedC,
    search, setSearch,
    dropdownOpen, setDropdownOpen,
    date, setDate,
    time, pickedTime, setPickedTime,
    type, setType,
    duration, setDuration,
    whatsapp, setWhatsapp,
    errorMsg,
    examinerId, setPickedExaminer,
    customers,
    customersQuery,
    slotsQuery,
    availableSlots,
    valid,
    isPending: createAppt.isPending,
    handleSave,
  };
}
