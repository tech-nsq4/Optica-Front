import type { ReactNode } from "react";
import { SHADOW, FRAME_IMAGES, frameSourceLabel, type GlassesOrder } from "..";

interface SpecsCardProps {
  order: GlassesOrder;
}

export function SpecsCard({ order }: SpecsCardProps) {
  const frameImg = FRAME_IMAGES[order.frame?.imageKey] ?? FRAME_IMAGES["rect"];
  const lensImg = FRAME_IMAGES["round"];

  const frameSourceText =
    frameSourceLabel(order.frameSource) || order.frame?.source || "";

  const segRight = order.segRight ?? order.segHeight ?? "";
  const segLeft = order.segLeft ?? (order.segHeight && !order.segRight ? order.segHeight : "");

  const measurements: string[] = [];
  if (order.pdRight) measurements.push(`PD يمين ${order.pdRight}`);
  if (order.pdLeft) measurements.push(`PD يسار ${order.pdLeft}`);
  if (segRight) measurements.push(`ارتفاع يمين ${segRight}`);
  if (segLeft) measurements.push(`ارتفاع يسار ${segLeft}`);

  const coatingText =
    order.coatingNames && order.coatingNames.length > 0
      ? order.coatingNames.join(" · ")
      : order.lens?.coating;

  const rows: { label: string; value: ReactNode }[] = [
    {
      label: "الإطار",
      value: (
        <div className="flex items-center gap-2">
          <img
            src={frameImg}
            alt="إطار"
            className="h-9 w-16 object-contain rounded"
          />
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-700">
              {order.frame?.brand} {order.frame?.model}
            </p>
            <p className="text-[11px] text-slate-400">
              {[order.frame?.material, order.frame?.sku, frameSourceText]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
      ),
    },
    {
      label: "العدسات",
      value: (
        <div className="flex items-center gap-2">
          <img
            src={lensImg}
            alt="عدسة"
            className="h-9 w-16 object-contain rounded opacity-50"
          />
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-700">
              {order.lensType
                ? order.lensType
                : `${order.lens?.brand ?? ""} ${order.lens?.model ?? ""}`.trim() || "—"}
            </p>
            <p className="text-[11px] text-slate-400">
              {[order.lens?.qty, coatingText].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>
      ),
    },
    ...(order.tint
      ? [{ label: "اللون", value: <p className="text-sm text-slate-600">{order.tint}</p> }]
      : []),
    ...(measurements.length > 0
      ? [
          {
            label: "القياسات",
            value: <p className="text-sm text-slate-600">{measurements.join(" · ")}</p>,
          },
        ]
      : []),
    {
      label: "المعمل",
      value: (
        <p className="text-sm text-slate-700">
          معمل {order.lab} · رقم طلب المعمل {order.labRef}
        </p>
      ),
    },
    ...(order.labNote
      ? [
          {
            label: "ملاحظة للمعمل",
            value: <p className="text-sm text-slate-600">{order.labNote}</p>,
          },
        ]
      : []),
    {
      label: "موعد التسليم",
      value: (
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700">{order.dueDate}</span>
          {order.dueType === "today" && !order.isLate && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-500">
              اليوم
            </span>
          )}
          {order.isLate && (
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-500 animate-pulse">
              متأخر
            </span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="rounded-2xl bg-white p-5" style={{ boxShadow: SHADOW }}>
      <h3 className="text-sm font-bold text-slate-700 mb-4 text-right">
        مواصفات التصنيع
      </h3>
      <div className="divide-y divide-slate-50">
        {rows.map((r, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
          >
            <span className="shrink-0 text-xs text-slate-400">{r.label}</span>
            <div className="min-w-0">{r.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
