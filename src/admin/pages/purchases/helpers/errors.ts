import { ApiError } from "@/shared/services/api";

/**
 * Parse API error result with message and fields
 */
export interface ParsedError {
  message: string;
  fields?: Record<string, string>;
}

/**
 * Parse API error to user-friendly message
 */
export function parseApiError(err: unknown, defaultMessage?: string): ParsedError {
  if (err instanceof ApiError) {
    if ("errors" in err) {
      const errors = (err as ApiError & { errors: Record<string, string[]> }).errors;
      const fields: Record<string, string> = {};
      Object.entries(errors).forEach(([key, value]) => {
        fields[key] = Array.isArray(value) ? value[0] : String(value);
      });
      const firstError = Object.values(errors)[0];
      const message = Array.isArray(firstError) ? firstError[0] : String(firstError);
      return { message, fields };
    }
    return { message: err.message || defaultMessage || "حدث خطأ غير متوقع" };
  }
  
  if (err instanceof Error) {
    return { message: err.message };
  }
  
  return { message: defaultMessage || "حدث خطأ غير متوقع" };
}
