const BASE_URL = (import.meta.env.VITE_API_URL as string) ?? "/";

class ApiError extends Error {
  errors?: Record<string, string[]>;
  constructor(
    public status: number,
    public statusText: string,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NetworkError";
  }
}

// ─── 409 Branch Selection Handler (قابل للتسجيل من الـ store) ────────────────

type BranchSelectionHandler = (session: unknown) => void;
let _on409: BranchSelectionHandler | null = null;
type BranchAccessErrorHandler = () => void;
let _onBranch403: BranchAccessErrorHandler | null = null;

export function registerBranchSelectionHandler(handler: BranchSelectionHandler) {
  _on409 = handler;
}

export function registerBranchAccessErrorHandler(handler: BranchAccessErrorHandler) {
  _onBranch403 = handler;
}

type ErrorBody = {
  message?: string;
  code?: string;
  errors?: Record<string, string[] | string>;
  data?: { branch_session?: unknown };
};

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let body: ErrorBody | undefined;
    try {
      body = (await res.json()) as ErrorBody;
    } catch {
      // الرد مش JSON، هنستخدم statusText
    }

    let message = body?.message ?? res.statusText;
    let validationErrors: Record<string, string[]> | undefined;

    if (body?.errors && typeof body.errors === "object") {
      validationErrors = body.errors as Record<string, string[]>;
      const first = Object.values(body.errors)[0];
      if (first) message = Array.isArray(first) ? first[0] : String(first);
    }

    const errorFields = Object.keys(body?.errors ?? {});
    const isBranchFieldError = errorFields.some((field) => /^branch(?:_id)?$/i.test(field));
    if (res.status === 422) {
      if (errorFields.some((field) => /^branch_id$/i.test(field))) {
        message = "الفرع المحدد غير صالح أو غير تابع للمنشأة.";
      } else if (errorFields.some((field) => /^branch$/i.test(field))) {
        message = "الفرع المحدد غير صالح.";
      }
    }

    // 409 branch_selection_required — نطلّع الـ session ونفوّض للـ handler
    if (res.status === 409 && body?.code === "branch_selection_required") {
      _on409?.(body.data?.branch_session);
    }
    const errorText = [body?.message, ...Object.values(body?.errors ?? {}).flatMap((value) =>
      Array.isArray(value) ? value : [value]
    )].filter(Boolean).join(" ").toLowerCase();
    const unknownCostMatch = errorText.match(/set the cost of the old stock of\s+([^\s.,]+)\s+first\.?/i);
    if (res.status === 422 && unknownCostMatch) {
      window.dispatchEvent(new CustomEvent("opticflow:unknown-stock-cost", {
        detail: { sku: unknownCostMatch[1] },
      }));
    }
    const mentionsBranch = /branch|فرع/.test(errorText);
    const mentionsAccess = /access|permission|authorized|صلاحية|مصرح|وصول/.test(errorText);
    if (res.status === 403 && (isBranchFieldError || (mentionsBranch && mentionsAccess))) {
      _onBranch403?.();
    }

    const err = new ApiError(res.status, res.statusText, message);
    if (validationErrors) err.errors = validationErrors;
    throw err;
  }

  // 204 أو body فاضي
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

function getTokenForPath(path: string): string | null {
  try {
    const raw = localStorage.getItem("opticflow-app-store");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      state?: { token?: string; adminToken?: string };
    };
    if (path.startsWith("subscriber/")) return parsed?.state?.adminToken ?? null;
    return parsed?.state?.token ?? null;
  } catch {
    return null;
  }
}

const AUTH_SKIP_PATHS = [
  "auth/login",
  "auth/register",
  "auth/password",
  "auth/signup",
  "public/cities",
  "public/areas",
];

function defaultHeaders(path: string, extra?: HeadersInit, body?: BodyInit | null): Headers {
  const skipAuth = AUTH_SKIP_PATHS.some((p) => path.includes(p));
  const token = skipAuth ? null : getTokenForPath(path);
  const headers = new Headers({
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });
  new Headers(extra).forEach((value, key) => headers.set(key, value));

  // The browser must add the multipart boundary for FormData requests.
  if (typeof FormData !== "undefined" && body instanceof FormData) {
    headers.delete("Content-Type");
  }

  return headers;
}

// كل الطلبات بتعدي من هنا: بيحوّل أخطاء الشبكة/CORS لـ NetworkError
async function send(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: defaultHeaders(path, init.headers, init.body),
    });
  } catch (err) {
    if (err instanceof TypeError) {
      throw new NetworkError("فشل الاتصال بالخادم. تأكد من الإنترنت أو تواصل مع الدعم.");
    }
    throw err;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  init?: RequestInit
): Promise<T> {
  const res = await send(path, {
    method,
    ...(body !== undefined
      ? {
          body:
            typeof FormData !== "undefined" && body instanceof FormData
              ? body
              : JSON.stringify(body),
        }
      : {}),
    ...init,
  });
  return handleResponse<T>(res);
}

export const api = {
  get: <T>(path: string, init?: RequestInit) => request<T>("GET", path, undefined, init),
  post: <T>(path: string, body: unknown, init?: RequestInit) => request<T>("POST", path, body, init),
  put: <T>(path: string, body: unknown, init?: RequestInit) => request<T>("PUT", path, body, init),
  patch: <T>(path: string, body: unknown, init?: RequestInit) => request<T>("PATCH", path, body, init),
  delete: <T>(path: string, init?: RequestInit) => request<T>("DELETE", path, undefined, init),

  getBlob: async (path: string, init?: RequestInit): Promise<Blob> => {
    const res = await send(path, { method: "GET", ...init });
    if (!res.ok) await handleResponse(res);
    return res.blob();
  },

  postBlob: async (path: string, body: unknown, init?: RequestInit): Promise<Blob> => {
    const res = await send(path, {
      method: "POST",
      body: JSON.stringify(body),
      ...init,
    });
    if (!res.ok) await handleResponse(res);
    return res.blob();
  },
};

export { ApiError, NetworkError };
