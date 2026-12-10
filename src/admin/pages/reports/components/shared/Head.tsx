import { TH } from "./constants";

interface HeadProps {
  cols: string[];
}

export function Head({ cols }: HeadProps) {
  return (
    <thead>
      <tr className="border-b-2 border-slate-200 bg-slate-50">
        {cols.map(c => (
          <th key={c} className={TH}>
            {c}
          </th>
        ))}
      </tr>
    </thead>
  );
}
