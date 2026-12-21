import type { POSProduct } from "@/admin/services/pos.service";
import type { SalePayment } from "@/admin/services/pos.service";
import type { Prescription } from "@/admin/services/prescriptions.service";
import type { PayKey } from "./constants";

export const fmt = (n: number) =>
  (n / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const toHalalas = (v: string) =>
  v === "" ? 0 : Math.round(Number(v) * 100);

export function isMedicalLens(p: POSProduct) {
  const slug = (p.category?.slug ?? "").toLowerCase();
  const nameAr = p.category?.name_ar ?? "";
  return (
    p.made_to_order ||
    (slug.includes("lens") && !slug.includes("contact")) ||
    nameAr.includes("طبية")
  );
}

export function getArabicError(
  message: string | undefined,
  errors?: Record<string, string[] | string>,
): string[] {
  const out: string[] = [];

  if (errors && typeof errors === "object") {
    Object.entries(errors).forEach(([field, val]) => {
      const list = Array.isArray(val) ? val : [String(val)];
      list.forEach((err) => {
        if (/lab order is required/i.test(err)) {
          out.push(
            "السلة تحتوي على عدسات طبية: يجب إدخال بيانات طلب المعمل (المعمل، تاريخ التسليم، نسبة العربون)",
          );
        } else if (/payments must total/i.test(err)) {
          // استخرج المبلغ المطلوب من الرسالة إذا وُجد
          const match = err.match(/\((\d+)\s*halalas?\)/i);
          const amountSAR = match ? (parseInt(match[1]) / 100).toFixed(2) : null;
          out.push(
            amountSAR
              ? `مبلغ الدفع لا يطابق الإجمالي المستحق (${amountSAR} ر.س) — تأكد من المعاملة الضريبية المختارة أو حدّث الصفحة وحاول مجدداً`
              : "مبلغ الدفع لا يطابق الإجمالي المستحق — تأكد من المعاملة الضريبية المختارة أو حدّث الصفحة وحاول مجدداً",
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
          ? `مبلغ الدفع لا يطابق الإجمالي المستحق (${amountSAR} ر.س) — تأكد من المعاملة الضريبية المختارة أو حدّث الصفحة وحاول مجدداً`
          : "مبلغ الدفع لا يطابق الإجمالي المستحق — تأكد من المعاملة الضريبية المختارة أو حدّث الصفحة وحاول مجدداً",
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

export const warnCls = (w: boolean) =>
  w ? "border-amber-300 bg-amber-50" : "";
