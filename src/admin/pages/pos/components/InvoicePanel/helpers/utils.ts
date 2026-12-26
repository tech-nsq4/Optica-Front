import type { POSProduct } from "@/admin/services/pos.service";
import type { SalePayment } from "@/admin/services/pos.service";
import type { Prescription } from "@/admin/services/prescriptions.service";
import type { PayKey } from "./constants";
import { PAY_METHODS } from "./constants";

export const fmt = (n: number) =>
  (n / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const toHalalas = (v: string) =>
  v === "" ? 0 : Math.round(Number(v) * 100);

/** يحوّل نص حقل رقمي (PD / ارتفاع التركيب) لرقم أو null لو فاضي أو غير رقمي */
export const toNumOrNull = (v: string): number | null => {
  const t = (v ?? "").trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};

export function isMedicalLens(p: POSProduct) {
  const slug = (p.category?.slug ?? "").toLowerCase();
  const nameAr = p.category?.name_ar ?? "";
  return (
    p.made_to_order ||
    (slug.includes("lens") && !slug.includes("contact")) ||
    nameAr.includes("طبية")
  );
}

const FIELD_MESSAGES: Record<string, string> = {
  "order.lens_type_id":
    "نوع العدسة المختار غير متاح — سيتم تحديث القائمة، اختر النوع مرة أخرى",
  "order.coating_ids":
    "أحد الطلاءات المختارة غير متاح — سيتم تحديث القائمة، اختر الطلاءات مرة أخرى",
  "order.pd_right": "قيمة PD يمين خارج المدى المسموح (10–50 مم)",
  "order.pd_left": "قيمة PD يسار خارج المدى المسموح (10–50 مم)",
  "order.seg_height_right": "ارتفاع التركيب يمين خارج المدى المسموح (5–50)",
  "order.seg_height_left": "ارتفاع التركيب يسار خارج المدى المسموح (5–50)",
  "order.frame_source": "مصدر الإطار غير صالح — اختر «من المحل» أو «إطار العميل»",
  "order.deposit_pct": "نسبة العربون يجب أن تكون 25 أو 50 أو 75 أو 100",
  "order.due_at": "تاريخ التسليم لا يمكن أن يكون قبل اليوم",
  "order.lab_id": "المعمل المختار غير نشط أو غير موجود — اختر معملًا آخر",
  tint: "اللون: الحد الأقصى 60 حرفًا",
  "order.tint": "اللون: الحد الأقصى 60 حرفًا",
  "order.lab_note": "ملاحظات الورشة: الحد الأقصى 500 حرف",
  customer_id: "طلب التصنيع يتطلب اختيار عميل مسجّل",
};

export function getArabicError(
  message: string | undefined,
  errors?: Record<string, string[] | string>,
): string[] {
  const out: string[] = [];

  if (errors && typeof errors === "object") {
    Object.entries(errors).forEach(([field, val]) => {
      const list = Array.isArray(val) ? val : [String(val)];
      const known = FIELD_MESSAGES[field];
      list.forEach((err) => {
        if (known) {
          out.push(known);
        } else if (/lab order is required/i.test(err)) {
          out.push(
            "السلة تحتوي على عدسة طبية: يجب تفعيل طلب التصنيع وإدخال بيانات المعمل وتاريخ التسليم والعربون",
          );
        } else if (/payments must total/i.test(err)) {
          // استخرج المبلغ المطلوب من الرسالة إذا وُجد
          const match = err.match(/\((\d+)\s*halalas?\)/i);
          const amountSAR = match ? (parseInt(match[1]) / 100).toFixed(2) : null;
          out.push(
            amountSAR
              ? `مبلغ الدفع لا يطابق العربون المطلوب (${amountSAR} ر.س) — تأكد من نسبة العربون أو حدّث الصفحة وحاول مجدداً`
              : "مبلغ الدفع لا يطابق العربون المطلوب — تأكد من نسبة العربون أو حدّث الصفحة وحاول مجدداً",
          );
        } else if (/required/i.test(err)) {
          out.push(`الحقل "${field}" مطلوب`);
        } else if (/not found/i.test(err)) {
          out.push(`${field}: غير موجود`);
        } else {
          out.push(`${field}: ${err}`);
        }
      });
    });
  }

  if (out.length === 0) {
    const m = (message ?? "").toLowerCase();
    if (m.includes("lab order is required")) {
      out.push(
        "السلة تحتوي على عدسات طبية: يجب إدخال بيانات طلب المعمل (المعمل، تاريخ التسليم، نسبة العربون)",
      );
    } else if (m.includes("payments must total")) {
      const match = (message ?? "").match(/\((\d+)\s*halalas?\)/i);
      const amountSAR = match ? (parseInt(match[1]) / 100).toFixed(2) : null;
      out.push(
        amountSAR
          ? `مبلغ الدفع لا يطابق العربون المطلوب (${amountSAR} ر.س) — تأكد من نسبة العربون أو حدّث الصفحة وحاول مجدداً`
          : "مبلغ الدفع لا يطابق العربون المطلوب — تأكد من نسبة العربون أو حدّث الصفحة وحاول مجدداً",
      );
    } else if (m.includes("prescription") && m.includes("not found")) {
      out.push("رقم فحص النظر غير موجود، يرجى التحقق من الرقم");
    } else if (message) {
      out.push(message);
    }
  }

  return out.length > 0 ? out : ["حدث خطأ، حاول مرة أخرى"];
}

export function formatPrescriptionSummary(rx: Prescription): string {
  const formatEye = (
    eye: Prescription["od"] | Prescription["os"],
    label: string,
  ): string => {
    const parts: string[] = [];
    if (eye.sph != null)
      parts.push(eye.sph > 0 ? `+${eye.sph.toFixed(2)}` : eye.sph.toFixed(2));
    if (eye.cyl != null)
      parts.push(
        `/ ${eye.cyl > 0 ? `+${eye.cyl.toFixed(2)}` : eye.cyl.toFixed(2)}`,
      );
    if (eye.axis != null) parts.push(`× ${eye.axis}`);
    return parts.length > 0 ? `${label}: ${parts.join(" ")}` : "";
  };

  const od = formatEye(rx.od, "OD");
  const os = formatEye(rx.os, "OS");

  return [od, os].filter(Boolean).join(" | ") || "بدون قيم";
}

export const toApiMethod = (k: PayKey): SalePayment["method"] =>
  k === "cash" ? "cash" : k === "mada" ? "card" : "transfer";

export const metaOf = (k: PayKey): SalePayment["meta"] =>
  k === "mada" || k === "tamara" || k === "tabby" ? { provider: k } : undefined;


export function paymentReferenceIssue(
  split: boolean,
  method: PayKey,
  splitAmts: Record<PayKey, string>,
  reference: string
): string | null {
  const ref = (reference ?? "").trim();

  const check = (k: PayKey): string | null => {
    if (k === "cash") return null;
    if (k === "mada") return ref.length >= 6 ? null : "مرجع السداد لمدى/البطاقة يجب أن يكون 6 أحرف على الأقل";
    return ref.length > 0 ? null : "مرجع السداد مطلوب لطريقة الدفع بالتحويل";
  };

  if (split) {
    for (const m of PAY_METHODS) {
      if (toHalalas(splitAmts[m.key]) > 0) {
        const err = check(m.key);
        if (err) return err;
      }
    }
    return null;
  }
  return check(method);
}

export const warnCls = (w: boolean) =>
  w ? "border-amber-300 bg-amber-50" : "";
