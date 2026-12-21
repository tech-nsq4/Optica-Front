import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface Props {
  visible: boolean;
}

export function LogoutOverlay({ visible }: Props) {
  const [shown, setShown] = useState(false);

  // Fade in after mount so the CSS transition actually runs
  useEffect(() => {
    if (!visible) {
      setShown(false);
      return;
    }
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [visible]);

  // Lock page scroll while the overlay is up
  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  if (!visible) return null;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      dir="rtl"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white transition-opacity duration-300 ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Logo */}
      <div className="mb-8 flex select-none items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
          <span className="text-lg font-black tracking-tight text-white">O</span>
        </div>
        <span className="text-2xl font-black tracking-tight text-slate-800">
          Optic<span className="text-indigo-600">Flow</span>
        </span>
      </div>

      {/* Spinner */}
      <div className="relative flex items-center justify-center" aria-hidden="true">
        <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-slate-100 border-t-indigo-500" />
        <div className="absolute h-6 w-6 animate-spin rounded-full border-2 border-slate-100 border-b-indigo-300 [animation-direction:reverse] [animation-duration:600ms]" />
      </div>

      <p className="mt-6 text-sm tracking-wide text-slate-400">جاري تسجيل الخروج…</p>
    </div>,
    document.body
  );
}