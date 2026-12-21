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

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = res.statusText;
    let validationErrors: Record<string, string[]> | undefined;
    try {
      const body = await res.json();
      if (body?.errors && typeof body.errors === "object") {
        validationErrors = body.errors as Record<string, string[]>;
        const firstField = Object.keys(body.errors)[0];
        const first = body.errors[firstField];
        message = Array.isArray(first) ? first[0] : String(first);
      } else {
        message = body?.message ?? message;
      }
    } catch {
      // keep statusText
    }
    const err = new ApiError(res.status, res.statusText, message);
    if (validationErrors) err.errors = validationErrors;
    throw err;
  }
  return res.json() as Promise<T>;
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

function defaultHeaders(path: string, extra?: HeadersInit): HeadersInit {
  const skipAuth = AUTH_SKIP_PATHS.some((p) => path.includes(p));
  const token = skipAuth ? null : getTokenForPath(path);
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extra as Record<string, string>),
  };
}

// طلب موحد: بيحوّل أخطاء الشبكة/CORS لـ NetworkError
async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  init?: RequestInit
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      ...init,
      headers: defaultHeaders(path, init?.headers),
    });
  } catch (err) {
    if (err instanceof TypeError) {
      throw new NetworkError("فشل الاتصال بالخادم. تأكد من الإنترنت أو تواصل مع الدعم.");
    }
    throw err;
  }
  return handleResponse<T>(res);
}

export const api = {
  get: <T>(path: string, init?: RequestInit) => request<T>("GET", path, undefined, init),
  post: <T>(path: string, body: unknown, init?: RequestInit) => request<T>("POST", path, body, init),
  put: <T>(path: string, body: unknown, init?: RequestInit) => request<T>("PUT", path, body, init),
  patch: <T>(path: string, body: unknown, init?: RequestInit) => request<T>("PATCH", path, body, init),
  delete: <T>(path: string, init?: RequestInit) => request<T>("DELETE", path, undefined, init),

  getBlob: async (path: string, init?: RequestInit): Promise<Blob> => {
    let res: Response;
    try {
      res = await fetch(`${BASE_URL}${path}`, {
        method: "GET",
        ...init,
        headers: defaultHeaders(path, init?.headers),
      });
    } catch (err) {
      if (err instanceof TypeError) throw new NetworkError("فشل الاتصال بالخادم.");
      throw err;
    }
    if (!res.ok) throw new ApiError(res.status, res.statusText, "Download failed");
    return res.blob();
  },
};

export { ApiError, NetworkError };