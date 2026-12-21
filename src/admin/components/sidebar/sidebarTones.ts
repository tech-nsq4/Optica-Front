export type SidebarTone = "indigo" | "sky" | "violet" | "emerald" | "amber";

interface ToneClasses {
  /** Icon tile when the item is not active */
  tile: string;
  /** Group header icon */
  groupIcon: string;
}

// Full class names are written out so Tailwind can detect them
export const SIDEBAR_TONES: Record<SidebarTone, ToneClasses> = {
  indigo: {
    tile: "bg-indigo-50 text-indigo-500 group-hover:bg-indigo-100",
    groupIcon: "text-indigo-400",
  },
  sky: {
    tile: "bg-sky-50 text-sky-500 group-hover:bg-sky-100",
    groupIcon: "text-sky-400",
  },
  violet: {
    tile: "bg-violet-50 text-violet-500 group-hover:bg-violet-100",
    groupIcon: "text-violet-400",
  },
  emerald: {
    tile: "bg-emerald-50 text-emerald-500 group-hover:bg-emerald-100",
    groupIcon: "text-emerald-400",
  },
  amber: {
    tile: "bg-amber-50 text-amber-500 group-hover:bg-amber-100",
    groupIcon: "text-amber-400",
  },
};
