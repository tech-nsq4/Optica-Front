import { useAppStore } from "@/shared/store/useAppStore";

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  if (h.length !== 6) return "99 102 241";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return `${r} ${g} ${b}`;
}

export function useBrandVars(): React.CSSProperties {
  const brand = useAppStore((s) => s.brandColor);
  const rgb   = hexToRgb(brand);
  return {
    "--brand":     brand,
    "--brand-rgb": rgb,
    "--brand-50":  `rgb(${rgb} / 0.08)`,
    "--brand-100": `rgb(${rgb} / 0.15)`,
  } as React.CSSProperties;
}
