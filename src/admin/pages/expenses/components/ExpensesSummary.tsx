import { DollarSign, TrendingUp, Layers } from "lucide-react";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

export function ExpensesSummary({
  summary,
  isLoading,
}: {
  summary: {
    total_net: number;
    total_tax: number;
    total_gross: number;
    by_category: Array<{
      category: string;
      count: number;
      total: number;
    }>;
  };
  isLoading: boolean;
}) {
  if (isLoading) return null;

  const cards = [
    {
      icon: DollarSign,
      label: "الإجمالي الكلي",
      value: summary.total_gross,
      bgColor: "bg-indigo-50",
      iconColor: "text-indigo-600",
      textColor: "text-indigo-900",
    },
    {
      icon: Layers,
      label: "المبلغ الصافي",
      value: summary.total_net,
      bgColor: "bg-emerald-50",
      iconColor: "text-emerald-600",
      textColor: "text-emerald-900",
    },
    {
      icon: TrendingUp,
      label: "الضريبة المضافة",
      value: summary.total_tax,
      bgColor: "bg-amber-50",
      iconColor: "text-amber-600",
      textColor: "text-amber-900",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className="rounded-xl bg-white p-5 border border-slate-100 hover:border-slate-200 transition-colors"
          style={{ boxShadow: SHADOW }}
        >
          <div className="flex items-center justify-between gap-3">
            {/* Icon on the right */}
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.bgColor}`}
            >
              <card.icon className={`h-5 w-5 ${card.iconColor}`} />
            </div>
            
            {/* Text and amount on the left */}
            <div className="flex-1 text-right">
              <p className="text-xs font-medium text-slate-500 mb-1.5">
                {card.label}
              </p>
              <p className={`text-2xl font-bold ${card.textColor} tabular-nums`}>
                {formatAmount(card.value)}
                <span className="text-sm font-normal text-slate-500 mr-1">
                  ر.س
                </span>
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
