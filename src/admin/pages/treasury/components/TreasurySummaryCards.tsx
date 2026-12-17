import { Wallet, Building2, CreditCard, Users } from "lucide-react";
import type { TreasurySummaryResponse } from "@/admin/services/treasury.service";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

function formatAmount(halalas: number | undefined | null): string {
  if (halalas === undefined || halalas === null || isNaN(halalas)) {
    return "0.00";
  }
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(halalas / 100);
}

export function TreasurySummaryCards({
  summary,
}: {
  summary: TreasurySummaryResponse["data"];
}) {
  const accounts = [
    {
      icon: Wallet,
      label: "النقدية",
      data: summary.cash,
      bgColor: "bg-indigo-50",
      iconColor: "text-indigo-600",
      textColor: "text-indigo-900",
    },
    {
      icon: Building2,
      label: "البنك",
      data: summary.bank,
      bgColor: "bg-emerald-50",
      iconColor: "text-emerald-600",
      textColor: "text-emerald-900",
    },
    {
      icon: CreditCard,
      label: "البطاقات",
      data: summary.cards,
      bgColor: "bg-amber-50",
      iconColor: "text-amber-600",
      textColor: "text-amber-900",
    },
    {
      icon: Users,
      label: "المزودين",
      data: summary.providers,
      bgColor: "bg-rose-50",
      iconColor: "text-rose-600",
      textColor: "text-rose-900",
    },
  ];

  return (
    <div className="mb-6">
      {/* Account Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {accounts.map((account, idx) => (
          <div
            key={idx}
            className="rounded-xl bg-white p-5 border border-slate-100 hover:border-slate-200 transition-colors"
            style={{ boxShadow: SHADOW }}
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${account.bgColor}`}
              >
                <account.icon className={`h-5 w-5 ${account.iconColor}`} />
              </div>
              <div className="flex-1 text-right">
                <p className="text-xs font-medium text-slate-500 mb-1">
                  {account.label}
                </p>
                <p className={`text-xl font-bold ${account.textColor} tabular-nums`}>
                  {formatAmount(account.data.closing)}
                  <span className="text-xs font-normal text-slate-500 mr-1">
                    ر.س
                  </span>
                </p>
              </div>
            </div>
            
            {/* In/Out Details */}
            <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100">
              <div className="text-emerald-600">
                <span className="text-slate-500">وارد:</span>{" "}
                <span className="font-medium tabular-nums">
                  {formatAmount(account.data.in)}
                </span>
              </div>
              <div className="text-rose-600">
                <span className="text-slate-500">صادر:</span>{" "}
                <span className="font-medium tabular-nums">
                  {formatAmount(account.data.out)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Total Summary */}
      <div
        className="rounded-xl bg-white border border-slate-200 p-6"
        style={{ boxShadow: SHADOW }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">إجمالي الخزينة</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">
              {formatAmount(summary.closing_total)}
              <span className="text-base font-normal text-slate-500 mr-2">
                ر.س
              </span>
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs text-slate-500 mb-1">الرصيد الافتتاحي</p>
              <p className="text-lg font-semibold text-slate-700 tabular-nums">
                {formatAmount(summary.opening_total)}
                <span className="text-xs font-normal text-slate-500 mr-1">ر.س</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 mb-1">صافي الحركة</p>
              <p className="text-lg font-semibold text-indigo-600 tabular-nums">
                {formatAmount(summary.total_net)}
                <span className="text-xs font-normal text-slate-500 mr-1">ر.س</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
