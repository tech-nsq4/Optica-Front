import { businessDaysFromToday, timeZoneForApiValue } from "@/shared/utils/date";

export function text(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (typeof v === "object" && "name" in v) {
    const n = (v as { name?: unknown }).name;
    return typeof n === "string" ? n : "";
  }
  return "";
}

export function customerName(c: unknown): string {
  if (typeof c === "string") return c;
  if (c && typeof c === "object" && "name" in c) {
    const n = (c as { name?: unknown }).name;
    return typeof n === "string" ? n : "";
  }
  return "";
}

const ORDER_TEXT_KEYS = [
  "lab",
  "branch",
  "doctor",
  "customerTier",
  "customerPhone",
  "brand",
  "lensModel",
  "power",
  "labRef",
  "labNote",
  "invoiceRef",
  "dueDate",
  "dueLabel",
  "createdDate",
  "pd",
  "lensType",
  "tint",
  "pdRight",
  "pdLeft",
  "segRight",
  "segLeft",
  "segHeight",
  "frameSource",
  "time",
];

function textFields(obj: unknown, keys: string[]): unknown {
  if (!obj || typeof obj !== "object") return obj;
  const out: Record<string, unknown> = { ...(obj as Record<string, unknown>) };
  for (const k of keys) if (out[k] != null) out[k] = text(out[k]);
  return out;
}

// ─── Date helpers ────────────────────────────────────────────────────────────

function daysUntil(dateStr: string | null | undefined): number | null {
  // مقارنة بتاريخ الرياض: due_at تاريخ بس (YYYY-MM-DD) واليوم الحالي يوم الرياض
  return businessDaysFromToday(dateStr);
}

function formatDueDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const diff = daysUntil(dateStr);
  if (diff === null) return dateStr;

  if (diff < 0) return `متأخر ${Math.abs(diff)} يوم`;
  if (diff === 0) return "اليوم";
  if (diff === 1) return "غدًا";
  if (diff <= 7) return `بعد ${diff} أيام`;

  return new Date(dateStr).toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: timeZoneForApiValue(dateStr),
  });
}

function formatCreatedDate(iso: unknown): string {
  if (typeof iso !== "string") return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: timeZoneForApiValue(iso),
  });
}

// ─── Items → frame / lens ────────────────────────────────────────────────────

type ApiItem = {
  name?: unknown;
  brand_name?: unknown;
  category_slug?: unknown;
  sku?: unknown;
  qty?: unknown;
};

function mapItems(out: Record<string, unknown>) {
  if (!Array.isArray(out.items) || out.items.length === 0) return;
  const items = out.items as ApiItem[];

  const frame = items.find((i) => i.category_slug === "frame");
  const lens = items.find((i) => i.category_slug === "lens");

  if (!out.frame && frame) {
    out.frame = {
      brand: text(frame.brand_name),
      model: text(frame.name),
      sku: text(frame.sku),
    };
  }
  if (!out.lens && lens) {
    out.lens = {
      brand: text(lens.brand_name),
      model: text(lens.name),
      qty: text(lens.qty),
    };
  }

  // الملخص اللي بيظهر في قوائم الطلبات
  if (!out.brand) {
    const main = frame ?? items[0];
    out.brand = [text(main.brand_name), text(main.name)].filter(Boolean).join(" ");
  }
  if (!out.lensModel) {
    out.lensModel = lens ? text(lens.name) : "";
  }
}

// ─── Prescription → rx rows ──────────────────────────────────────────────────

function pick(...candidates: unknown[]): string {
  for (const c of candidates) {
    if (c != null && c !== "") return text(c);
  }
  return "—";
}

function buildRx(p: Record<string, unknown>) {
  const od = p.od && typeof p.od === "object" ? (p.od as Record<string, unknown>) : {};
  const os = p.os && typeof p.os === "object" ? (p.os as Record<string, unknown>) : {};

  return [
    {
      eye: "OD" as const,
      sph: pick(od.sph, p.od_sph),
      cyl: pick(od.cyl, p.od_cyl),
      axis: pick(od.axis, p.od_axis),
      add: pick(od.add, p.od_add),
      va: pick(od.va, p.od_va),
    },
    {
      eye: "OS" as const,
      sph: pick(os.sph, p.os_sph),
      cyl: pick(os.cyl, p.os_cyl),
      axis: pick(os.axis, p.os_axis),
      add: pick(os.add, p.os_add),
      va: pick(os.va, p.os_va),
    },
  ];
}

// ─── Main ────────────────────────────────────────────────────────────────────

export function normalizeOrder<T extends object>(order: T): T {
  const out: Record<string, unknown> = { ...(order as Record<string, unknown>) };

  // snake_case → camelCase
  if ("due_at" in out) {
    out.dueDate = out.due_at;
    out.dueLabel = formatDueDate(out.due_at as string | null);
  }
  if ("is_late" in out) out.isLate = out.is_late;

  if ("due_at" in out || "is_due_today" in out) {
    const isLate = Boolean(out.is_late);
    const isDueToday =
      "is_due_today" in out
        ? Boolean(out.is_due_today)
        : daysUntil(out.due_at as string | null) === 0;
    out.dueType = isLate ? "past" : isDueToday ? "today" : "future";
  }

  if ("balance_due" in out) out.remaining = out.balance_due;
  if ("insurance_share" in out) out.insurance = out.insurance_share;
  if ("lab_ref" in out && out.labRef == null) out.labRef = out.lab_ref;
  if ("lab_note" in out && out.labNote == null) out.labNote = out.lab_note;

  // ── حقول طلب التصنيع الجديدة (نوع العدسة، الطلاءات، القياسات، مصدر الإطار) ──
  // الأسماء بتتعرض من الطلب نفسه لأنها محفوظة وقت البيع حتى لو الاختيار اتغيّر بعدها
  if ("lens_type" in out) out.lensType = text(out.lens_type);
  if (Array.isArray(out.coatings)) {
    out.coatingNames = (out.coatings as unknown[])
      .map(c => (c && typeof c === "object" ? text((c as Record<string, unknown>).name) : text(c)))
      .filter(Boolean);
  }
  if ("tint" in out) out.tint = text(out.tint);
  if ("pd_right" in out) out.pdRight = text(out.pd_right);
  if ("pd_left" in out) out.pdLeft = text(out.pd_left);
  if ("seg_height_right" in out) out.segRight = text(out.seg_height_right);
  if ("seg_height_left" in out) out.segLeft = text(out.seg_height_left);
  // ارتفاع التركيب القديم (نص واحد) لسه بيرجع للطلبات القديمة
  if ("seg_height" in out && typeof out.seg_height === "string") out.segHeight = out.seg_height;
  if ("frame_source" in out) out.frameSource = out.frame_source;
  if (out.number != null && out.id != null && typeof out.id === "number") {
    out.displayId = out.number;
  }

  if ("items_summary" in out) {
    out.brand = out.items_summary;
    out.lensModel = "";
  }
  mapItems(out);

  // عرض سريع للوحات/الجداول: نوع العدسة المحفوظ على الطلب
  if (out.lensType && !out.lensModel) out.lensModel = out.lensType;

  if (out.invoice && typeof out.invoice === "object") {
    out.invoiceRef = text((out.invoice as Record<string, unknown>).number);
  }
  if (out.created_at != null && !out.createdDate) {
    out.createdDate = formatCreatedDate(out.created_at);
  }
  if (out.customer && typeof out.customer === "object") {
    const phone = (out.customer as Record<string, unknown>).phone;
    if (phone != null && !out.customerPhone) out.customerPhone = text(phone);
  }

  for (const k of ORDER_TEXT_KEYS) {
    if (out[k] != null) out[k] = text(out[k]);
  }

  if (out.customer != null) {
    if (
      typeof out.customer === "object" &&
      out.customer !== null &&
      "id" in out.customer &&
      out.customer_id == null
    ) {
      out.customer_id = (out.customer as { id?: unknown }).id;
    }
    out.customer = customerName(out.customer);
  }

  out.frame = textFields(out.frame, ["brand", "model", "material", "sku", "source"]);
  out.lens = textFields(out.lens, ["brand", "model", "qty", "coating"]);

  if (Array.isArray(out.log)) {
    out.log = out.log.map((e) => textFields(e, ["note", "by", "date", "time"]));
  }

  const rxSource = out.prescription ?? out.prescription_snapshot;
  
  if (rxSource != null && typeof rxSource === "object") {
    const p = rxSource as Record<string, unknown>;
    out.rx = buildRx(p);

    // حفظ prescription_id للاستخدام في RxTable
    if (p.id != null) {
      out.prescription_id = p.id;
    }

    if (p.pd != null) out.pd = text(p.pd);
    else if (p.pd_far != null) out.pd = `${text(p.pd_far)} مم`;
    if (p.pd_od != null) out.prescriptionPdRight = text(p.pd_od);
    if (p.pd_os != null) out.prescriptionPdLeft = text(p.pd_os);
    
    if (p.type != null) out.rxType = text(p.type);
    if (p.type_label != null) out.prescriptionTypeLabel = text(p.type_label);
    if (p.examiner != null) out.doctor = text(p.examiner);
    if (p.examined_at != null) out.prescriptionExaminedAt = formatCreatedDate(p.examined_at);
  } else if (!Array.isArray(out.rx)) {
    out.rx = [];
  }
  return out as T;
}
