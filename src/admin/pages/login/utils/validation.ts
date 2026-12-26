const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

export type Errors = Partial<Record<"slug" | "identifier" | "password", string>>;

export function toLatinDigits(s: string) {
  return s
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export const normalizeIdentifier = (v: string) => toLatinDigits(v).trim();
export const normalizeSlug = (v: string) => v.trim().toLowerCase();

export function validate(slug: string, identifier: string, password: string): Errors {
  const e: Errors = {};
  if (!slug) e.slug = "أدخل رابط المحل";
  else if (!SLUG_RE.test(slug)) e.slug = "استخدم حروفًا إنجليزية صغيرة وأرقامًا وشرطات فقط";
  if (!identifier) e.identifier = "أدخل الجوال أو البريد أو اسم المستخدم";
  if (!password) e.password = "أدخل كلمة المرور";
  else if (password.length > 128) e.password = "كلمة المرور طويلة جدًا";
  return e;
}
