import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminAuthService } from "@/admin/services/auth.service";
import { useAppStore } from "@/shared/store/useAppStore";

// ─── Login ────────────────────────────────────────────────────────────────────

export function useAdminLogin() {
  const navigate     = useNavigate();
  const setAdminAuth = useAppStore((s) => s.setAdminAuth);

  const [isPending, setIsPending] = useState(false);
  const [error,     setError]     = useState("");

  async function login(phone: string, password: string, slug: string) {
    setError("");
    setIsPending(true);
    try {
      const res = await adminAuthService.login({ phone, password, slug });
      setAdminAuth(res.data.token, res.data.user);
      navigate("/admin/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "بيانات الدخول غير صحيحة، حاول مرة أخرى");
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
      // نفضل على الـ overlay شوية عشان تبان
      await new Promise((r) => setTimeout(r, 1200));
      clearAdminAuth();
      navigate("/admin/login");
    }
  }

  return { logout, loggingOut };
}

// ─── Forgot Password (3 steps) ─���──────────────────────────────────────────────

export function useForgotPassword() {
  const [step,       setStep]       = useState<"phone" | "otp" | "reset" | "done">("phone");
  const [isPending,  setIsPending]  = useState(false);
  const [error,      setError]      = useState("");
  const [phone,      setPhone]      = useState("");
  const [resetToken, setResetToken] = useState("");
  const [expiresAt,  setExpiresAt]  = useState("");

  // خطوة 1: طلب OTP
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

  // خطوة 2: التحقق من OTP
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

  // خطوة 3: تغيير كلمة المرور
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
