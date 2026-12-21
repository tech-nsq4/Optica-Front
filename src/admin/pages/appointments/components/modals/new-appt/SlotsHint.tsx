interface Props {
  slotsQuery: { isLoading: boolean; isSuccess: boolean; isError: boolean };
  availableSlots: string[];
}

export function SlotsHint({ slotsQuery, availableSlots }: Props) {
  const msg =
    slotsQuery.isLoading ? "جاري تحميل الأوقات..."
    : slotsQuery.isSuccess && availableSlots.length === 0 ? "لا توجد أوقات متاحة في هذا اليوم لهذا الأخصائي"
    : slotsQuery.isError ? "تعذّر تحميل الأوقات المتاحة — الأوقات المعروضة غير مؤكدة"
    : "الأوقات المتاحة فقط";

  return <p className="-mt-1 text-right text-[11px] text-slate-400">{msg}</p>;
}
