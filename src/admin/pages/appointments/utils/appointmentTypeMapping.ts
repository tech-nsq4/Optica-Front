import type { ApptType } from "../types";
import type { ApiApptType } from "@/admin/services/appointments.service";

const TYPE_TABLE: ReadonlyArray<{ ui: ApptType; api: ApiApptType }> = [
  { ui: "eye-exam",  api: "exam"      },
  { ui: "follow-up", api: "follow_up" },
];

export const BOOKABLE_TYPES: ApptType[] = TYPE_TABLE.map(r => r.ui);

export function localTypeToApi(t: ApptType): ApiApptType | null {
  return TYPE_TABLE.find(r => r.ui === t)?.api ?? null;
}

export function apiTypeToLocal(t: string): ApptType {
  return TYPE_TABLE.find(r => r.api === t)?.ui ?? "other";
}
