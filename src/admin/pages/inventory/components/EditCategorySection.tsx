import { cn } from "@/shared/lib/utils";
import { SectionCard } from "./FormFields";

export function EditCategorySection({
  categoryId,
  setCategoryId,
  categories,
}: {
  categoryId: number | null;
  setCategoryId: (v: number | null) => void;
  categories: any[];
}) {
  return (
    <SectionCard label="الفئة" hint="تحدد المواصفات المطلوبة.">
      <div className="flex items-center gap-2 flex-wrap">
        {categories.map(c => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategoryId(c.id)}
            className={cn(
              "rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer border",
              categoryId === c.id
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-slate-50 text-slate-500 border-slate-200 hover:border-indigo-300"
            )}
          >
            {c.name_ar || c.name}
          </button>
        ))}
      </div>
    </SectionCard>
  );
}
