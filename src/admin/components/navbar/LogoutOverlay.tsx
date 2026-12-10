import { useEffect, useState } from "react";

interface Props {
  visible: boolean;
}

export function LogoutOverlay({ visible }: Props) {
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    if (visible) {
      // slight delay so React paints before transition starts
      const t = setTimeout(() => setOpacity(1), 10);
      return () => clearTimeout(t);
    } else {
      setOpacity(0);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white"
      style={{ opacity, transition: "opacity 300ms ease" }}
    >
      {/* Logo */}
      <div className="mb-8 flex items-center gap-2 select-none">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
          <span className="text-lg font-black text-white tracking-tight">O</span>
        </div>
        <span className="text-2xl font-black text-slate-800 tracking-tight">
          Optic<span className="text-indigo-600">Flow</span>
        </span>
      </div>

      {/* Spinner */}
      <div className="relative flex items-center justify-center">
        <div className="h-12 w-12 rounded-full border-[3px] border-slate-100 border-t-indigo-500 animate-spin" />
        <div className="absolute h-6 w-6 rounded-full border-[2px] border-slate-100 border-b-indigo-300 animate-spin [animation-direction:reverse] [animation-duration:600ms]" />
      </div>

      {/* Text */}
      <p className="mt-6 text-sm text-slate-400 tracking-wide">جاري تسجيل الخروج…</p>
    </div>
  );
}
