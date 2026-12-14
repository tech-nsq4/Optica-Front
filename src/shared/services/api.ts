const BASE_URL = (import.meta.env.VITE_API_URL as string) ?? "/";

class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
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
        const firstMsg   = Array.isArray(body.errors[firstField])
          ? body.errors[firstField][0]
          : String(body.errors[firstField]);
        message = firstMsg;
      } else {
        message = body?.message ?? message;
      }
    } catch {
      // If JSON parse fails, keep statusText
    }
    const err = new ApiError(res.status, res.statusText, message);
    if (validationErrors) (err as ApiError & { errors: Record<string, string[]> }).errors = validationErrors;
    throw err;
  }
  return res.json() as Promise<T>;
}

// Network/CORS error that doesn't reach the server
class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NetworkError";
  }
}

function getTokenForPath(path: string): string | null {
  try {
    const raw = localStorage.getItem("opticflow-app-store");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      state?: { token?: string; adminToken?: string };
    };
    if (path.startsWith("subscriber/")) {
      return parsed?.state?.adminToken ?? null;
    }
    return parsed?.state?.token ?? null;
  } catch {
    return null;
  }
}

// Skip auth headers for login/signup paths to avoid preflight issues
const AUTH_SKIP_PATHS = ["auth/login", "auth/register", "auth/password"];

function defaultHeaders(path: string, extra?: HeadersInit): HeadersInit {
  const shouldSkipAuth = AUTH_SKIP_PATHS.some((skip) => path.includes(skip));
  const token = shouldSkipAuth ? null : getTokenForPath(path);
  
  return {
    "Content-Type": "application/json",
    "Accept": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

export const api = {
  get: <T>(path: string, init?: RequestInit): Promise<T> =>
    fetch(`${BASE_URL}${path}`, {
      method: "GET",
      ...init,
      headers: defaultHeaders(path, init?.headers),
    })
    .then((res) => handleResponse<T>(res))
    .catch((err) => {
      if (err.name === "TypeError" || err.message?.includes("fetch")) {
        throw new NetworkError("فشل الاتصال بالخادم. تأكد من اتصال الإنترنت.");
      }
      throw err;
    }),

  post: <T>(path: string, body: unknown, init?: RequestInit): Promise<T> =>
    fetch(`${BASE_URL}${path}`, {
      method: "POST",
      body: JSON.stringify(body),
      ...init,
      headers: defaultHeaders(path, init?.headers),
    })
    .then((res) => handleResponse<T>(res))
    .catch((err) => {
      if (err.name === "TypeError" || err.message?.includes("fetch")) {
        throw new NetworkError("فشل الاتصال بالخادم. تأكد من اتصال الإنترنت.");
      }
      throw err;
    }),

  put: <T>(path: string, body: unknown, init?: RequestInit): Promise<T> =>
    fetch(`${BASE_URL}${path}`, {
      method: "PUT",
      body: JSON.stringify(body),
      ...init,
      headers: defaultHeaders(path, init?.headers),
    })
    .then((res) => handleResponse<T>(res))
    .catch((err) => {
      if (err.name === "TypeError" || err.message?.includes("fetch")) {
        throw new NetworkError("فشل الاتصال بالخادم. تأكد من اتصال الإنترنت.");
      }
      throw err;
    }),

  patch: <T>(path: string, body: unknown, init?: RequestInit): Promise<T> =>
    fetch(`${BASE_URL}${path}`, {
      method: "PATCH",
      body: JSON.stringify(body),
      ...init,
      headers: defaultHeaders(path, init?.headers),
    })
    .then((res) => handleResponse<T>(res))
    .catch((err) => {
      if (err.name === "TypeError" || err.message?.includes("fetch")) {
        throw new NetworkError("فشل الاتصال بالخادم. تأكد من اتصال الإنترنت.");
      }
      throw err;
    }),

  delete: <T>(path: string, init?: RequestInit): Promise<T> =>
    fetch(`${BASE_URL}${path}`, {
      method: "DELETE",
      ...init,
      headers: defaultHeaders(path, init?.headers),
    })
    .then((res) => handleResponse<T>(res))
    .catch((err) => {
      if (err.name === "TypeError" || err.message?.includes("fetch")) {
        throw new NetworkError("فشل الاتصال بالخادم. تأكد من اتصال الإنترنت.");
      }
      throw err;
    }),

  getBlob: (path: string, init?: RequestInit): Promise<Blob> =>
    fetch(`${BASE_URL}${path}`, {
      method: "GET",
      ...init,
      headers: defaultHeaders(path, init?.headers),
    }).then((res) => {
      if (!res.ok) {
        throw new ApiError(res.status, res.statusText, "Download failed");
      }
      return res.blob();
    }),
};

export { ApiError, NetworkError };
