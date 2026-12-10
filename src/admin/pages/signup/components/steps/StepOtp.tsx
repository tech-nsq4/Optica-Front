import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import { Field, ErrorMsg, SubmitButton, BackButton, InfoBanner } from "../primitives";
import { inputCls } from "../../constants";

interface Props {
  isPending: boolean;
  error:     string;
  expiry:    string;
  onSubmit:  (otp: string) => void;
  onBack:    () => void;
}

export function StepOtp({ isPending, error, expiry, onSubmit, onBack }: Props) {
  const [otp, setOtp] = useState("");

  const expiryLabel = expiry
    ? new Date(expiry).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })
    : "";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(otp.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      <InfoBanner icon={MessageSquareText}>
        أرسلنا رمزاً مكوناً من 6 أرقام إلى جوالك.
        {expiryLabel && <span className="text-indigo-700/80"> ينتهي الرمز عند {expiryLabel}.</span>}
      </InfoBanner>

      <Field label="رمز التحقق">
        <input
          dir="ltr" type="text" inputMode="numeric" maxLength={6}
          autoComplete="one-time-code" autoFocus
          value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          placeholder="••••••" required
          className={`${inputCls} h-14 text-center text-2xl font-bold tracking-[0.6em] placeholder:tracking-[0.6em]`}
        />
      </Field>

      <ErrorMsg msg={error} />

      <div className="space-y-3">
        <SubmitButton loading={isPending} label="تأكيد الرمز" disabled={otp.length < 4} />
        <BackButton onClick={onBack} className="w-full" />
      </div>

    </form>
  );
}