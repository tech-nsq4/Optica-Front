import { formatAmount } from "../../helpers";

interface MoneyProps {
  halalas: number | null | undefined;
}

export function Money({ halalas }: MoneyProps) {
  return (
    <>
      <span className="tabular-nums" dir="ltr">
        {formatAmount(halalas)}
      </span>{" "}
      <span className="text-xs font-medium text-slate-400">ر.س</span>
    </>
  );
}
