import { Aperture } from "lucide-react";

export function LogoMark({ className = "" }: { className?: string }) {
  return <Aperture className={className} strokeWidth={1.8} aria-hidden="true" />;
}