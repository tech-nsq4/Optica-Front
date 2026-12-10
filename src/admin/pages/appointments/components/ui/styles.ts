export const SEL = [
  "w-full appearance-none rounded-xl border border-slate-200 bg-white",
  "px-4 py-2.5 pl-9 text-sm text-slate-700 outline-none",
  "focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition text-right",
].join(" ");

export const SCROLL = [
  "overscroll-contain",
  "[scrollbar-width:thin] [scrollbar-color:#e2e8f0_transparent]",
  "[&::-webkit-scrollbar]:w-1.5",
  "[&::-webkit-scrollbar-track]:bg-transparent",
  "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-200",
  "hover:[&::-webkit-scrollbar-thumb]:bg-slate-300",
].join(" ");

export const DATE_INPUT = [
  "relative",
  "[&::-webkit-calendar-picker-indicator]:absolute",
  "[&::-webkit-calendar-picker-indicator]:inset-0",
  "[&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full",
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer",
  "[&::-webkit-calendar-picker-indicator]:opacity-0",
].join(" ");
