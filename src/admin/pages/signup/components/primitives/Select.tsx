import { ChevronDown } from "lucide-react";
import { inputCls } from "../../constants";

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { className = "", children, ...rest } = props;
  return (
    <div className="relative">
      <select {...rest} className={`${inputCls} cursor-pointer appearance-none pl-10 ${className}`}>
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
    </div>
  );
}