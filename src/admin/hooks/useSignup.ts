import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { signupService } from "@/admin/services/signup.service";
import { useAppStore } from "@/shared/store/useAppStore";

export type SignupStep = "account" | "otp" | "organization" | "branch";

interface AccountForm {
  name: string;
  phone: string;
  password: string;
  passwordConfirm: string;
}

interface OrgForm {
  name: string;
  slug: string;
  vatNumber: string;
  crNumber: string;
  cityId: number | null;
  areaId: number | null;
  branchCount: number;
  dealsWithInsurance: boolean;
}

interface BranchForm {
  branchName: string;
  cityId: number | null;
  areaId: number | null;
  phone: string;
}

export function useSignup() {
  const navigate     = useNavigate();
  const setAdminAuth = useAppStore((s) => s.setAdminAuth);

  const [step,       setStep]       = useState<SignupStep>("account");
  const [isPending,  setIsPending]  = useState(false);
  const [error,      setError]      = useState("");
  const [otpExpiry,  setOtpExpiry]  = useState("");
  const [slugStatus, setSlugStatus] = useState<"idle" | "checking" | "ok" | "taken">("idle");

  // tokens persisted across steps
  const challengeToken = useRef("");
  const signupToken    = useRef("");

  // ── Step 1a: request OTP ──────────────────────────────────────────────────

  async function submitAccount(form: AccountForm) {
    setError("");
    setIsPending(true);
    try {
      const res = await signupService.requestOtp({
        phone:                 form.phone,
        name:                  form.name,
        password:              form.password,
        password_confirmation: form.passwordConfirm,
      });
      challengeToken.current = res.data.challenge_token;
      setOtpExpiry(res.data.expires_at);
      setStep("otp");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "حدث خطأ، حاول مرة أخرى");
    } finally {
      setIsPending(false);
    }
  }

  // ── Step 1b: verify OTP ───────────────────────────────────────────────────

  async function submitOtp(otp: string) {
    setError("");
    setIsPending(true);
    try {
      const res = await signupService.verifyOtp({
        challenge_token: challengeToken.current,
        code: otp,
      });
      signupToken.current = res.data.signup_token;
      setStep("organization");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "الرمز غير صحيح أو انتهت صلاحيته");
    } finally {
      setIsPending(false);
    }
  }

  // ── Step 2: organization ──────────────────────────────────────────────────

  async function submitOrganization(form: OrgForm) {
    setError("");
    setIsPending(true);
    try {
      await signupService.saveOrganization({
        signup_token:         signupToken.current,
        name:                 form.name,
        slug:                 form.slug,
        vat_number:           form.vatNumber || undefined,
        cr_number:            form.crNumber  || undefined,
        city_id:              form.cityId!,
        area_id:              form.areaId,
        branch_count:         form.branchCount,
        deals_with_insurance: form.dealsWithInsurance,
        accept_terms:         true,
      });
      setStep("branch");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "حدث خطأ في حفظ بيانات المنشأة");
    } finally {
      setIsPending(false);
    }
  }

  // ── Step 3: branch → done ─────────────────────────────────────────────────

  async function submitBranch(form: BranchForm) {
    setError("");
    setIsPending(true);
    try {
      const res = await signupService.saveBranch({
        signup_token: signupToken.current,
        name:         form.branchName,
        city_id:      form.cityId!,
        area_id:      form.areaId,
        phone:        form.phone || undefined,
      });
      // الـ signup response مش بيرجع session جاهزة، فبننشئ session مؤقتة
      // بتطلب اختيار الفرع عند أول تسجيل دخول بعد الإنشاء
      const defaultSession = {
        all_branches:       false,
        is_system_admin:    false,
        requires_selection: true,
        date:               new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()),
        working_branch:     null,
        branches:           [],
      };
      setAdminAuth(res.data.token, res.data.user, defaultSession);
      navigate("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "حدث خطأ في إنشاء الحساب");
    } finally {
      setIsPending(false);
    }
  }

  // ── Slug check ────────────────────────────────────────────────────────────

  const slugTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function checkSlug(slug: string) {
    if (!slug || slug.length < 3) { setSlugStatus("idle"); return; }
    setSlugStatus("checking");
    if (slugTimer.current) clearTimeout(slugTimer.current);
    slugTimer.current = setTimeout(async () => {
      try {
        const res = await signupService.checkSlug(slug);
        setSlugStatus(res.data.available ? "ok" : "taken");
      } catch {
        setSlugStatus("idle");
      }
    }, 500);
  }

  function goBack() {
    setError("");
    if (step === "otp")          setStep("account");
    else if (step === "organization") setStep("otp");
    else if (step === "branch")  setStep("organization");
  }

  return {
    step,
    isPending,
    error,
    otpExpiry,
    slugStatus,
    submitAccount,
    submitOtp,
    submitOrganization,
    submitBranch,
    checkSlug,
    goBack,
  };
}
