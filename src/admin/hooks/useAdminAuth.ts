import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { adminAuthService } from "@/admin/services/auth.service";
import { useAppStore } from "@/shared/store/useAppStore";
import { NetworkError, ApiError } from "@/shared/services/api";

// ─── Login ────────────────────────────────────────────────────────────────────

export function useAdminLogin() {
  const navigate       = useNavigate();
  const queryClient    = useQueryClient();
  const setAdminAuth   = useAppStore((s) => s.setAdminAuth);

  const [isPending, setIsPending] = useState(false);
  const [error,     setError]     = useState("");

  async function login(identifier: string, password: string, slug: string) {
    setError("");
    setIsPending(true);
    try {
      const res = await adminAuthService.login({ login: identifier, password, slug });
      queryClient.clear(); // امسح بيانات الحساب اللي قبله
      setAdminAuth(res.data.token, res.data.user, res.data.branch_session);

      if (res.data.must_change_password) {
        return navigate("/change-password");
      }
      if (res.data.branch_session.requires_selection) {
        return navigate("/select-branch");
      }
      navigate("/dashboard");
    } catch (err: unknown) {
      if (err instanceof NetworkError) {
        setError("فشل الاتصال. تحقق من الإنترنت أو تواصل مع الدعم الفني.");
      } else if (err instanceof ApiError) {
        const rateLimitMatch = err.message?.match(/Try again in (\d+) seconds/i);
        if (rateLimitMatch || err.message?.includes("Too many")) {
          const seconds = rateLimitMatch ? parseInt(rateLimitMatch[1]) : null;
          const minutes = seconds ? Math.ceil(seconds / 60) : null;
          if (minutes) {
            setError(`محاولات تسجيل دخول كثيرة جداً. حاول مرة أخرى بعد ${minutes} دقيقة`);
          } else {
            setError("محاولات تسجيل دخول كثيرة جداً. حاول مرة أخرى بعد قليل");
          }
        } else if (err.status === 401 || err.status === 422) {
          // الخطأ ممكن يرجع على errors.login
          const loginErr = (err as ApiError & { errors?: Record<string, string[]> }).errors?.login?.[0];
          setError(loginErr ?? err.message ?? "بيانات الدخول غير صحيحة");
        } else if (err.status >= 500) {
          setError("خطأ في الخادم. حاول مرة أخرى لاحقاً.");
        } else {
          setError(err.message || "حدث خطأ غير متوقع");
        }
      } else {
        setError("حدث خطأ غير متوقع، حاول مرة أخرى");
      }
      throw err;
    } finally {
      setIsPending(false);
    }
  }

  return { login, isPending, error };
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export function useAdminLogout() {
  const navigate       = useNavigate();
  const clearAdminAuth = useAppStore((s) => s.clearAdminAuth);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    try {
      await adminAuthService.logout();
    } catch {
      // يكمل الـ logout حتى لو الـ API فشل
    } finally {
      await new Promise((r) => setTimeout(r, 1200));
      clearAdminAuth();
      navigate("/login");
    }
  }

  return { logout, loggingOut };
}

// ─── Select Branch ────────────────────────────────────────────────────────────

export function useSelectBranch() {
  const navigate         = useNavigate();
  const queryClient      = useQueryClient();
  const setBranchSession = useAppStore((s) => s.setBranchSession);
  const clearAdminAuth   = useAppStore((s) => s.clearAdminAuth);
  const [isPending, setIsPending] = useState(false);
  const [error,     setError]     = useState("");

  async function selectBranch(branchId: number) {
    setError("");
    setIsPending(true);
    try {
      const res = await adminAuthService.selectBranch(branchId);
      setBranchSession(res.data.branch_session);
      navigate("/dashboard");
      await queryClient.invalidateQueries(); // حمّل بيانات الفرع الجديد
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 401) {
        clearAdminAuth();
        navigate("/login");
      } else if (err instanceof ApiError && err.status === 422) {
        const branchErr = (err as ApiError & { errors?: Record<string, string[]> }).errors?.branch_id?.[0];
        setError(branchErr ?? "الفرع غير متاح");
      } else {
        setError(err instanceof Error ? err.message : "حدث خطأ");
      }
    } finally {
      setIsPending(false);
    }
  }

  return { selectBranch, isPending, error };
}

// ─── Forgot Password (3 steps) ────────────────────────────────────────────────

export function useForgotPassword() {
  const [step,       setStep]       = useState<"phone" | "otp" | "reset" | "done">("phone");
  const [isPending,  setIsPending]  = useState(false);
  const [error,      setError]      = useState("");
  const [phone,      setPhone]      = useState("");
  const [resetToken, setResetToken] = useState("");
  const [expiresAt,  setExpiresAt]  = useState("");

  async function requestOtp(phoneNumber: string) {
    setError("");
    setIsPending(true);
    try {
      const res = await adminAuthService.requestOtp({ phone: phoneNumber });
      if (res.data.sent) {
        setPhone(phoneNumber);
        setExpiresAt(res.data.expires_at);
        setStep("otp");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "حدث خطأ، حاول مرة أخرى");
    } finally {
      setIsPending(false);
    }
  }

  async function verifyOtp(otp: string) {
    setError("");
    setIsPending(true);
    try {
      const res = await adminAuthService.verifyOtp({ phone, otp });
      setResetToken(res.data.reset_token);
      setExpiresAt(res.data.expires_at);
      setStep("reset");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "الرمز غير صحيح أو انتهت صلاحيته");
    } finally {
      setIsPending(false);
    }
  }

  async function resetPassword(password: string, passwordConfirmation: string) {
    setError("");
    setIsPending(true);
    try {
      await adminAuthService.resetPassword({
        reset_token:           resetToken,
        password,
        password_confirmation: passwordConfirmation,
      });
      setStep("done");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "فشل تحديث كلمة المرور، حاول مرة أخرى");
    } finally {
      setIsPending(false);
    }
  }

  function reset() {
    setStep("phone");
    setPhone("");
    setResetToken("");
    setError("");
  }

  return {
    step,
    isPending,
    error,
    expiresAt,
    requestOtp,
    verifyOtp,
    resetPassword,
    reset,
  };
}