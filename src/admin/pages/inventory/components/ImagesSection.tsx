import { useRef } from "react";
import { Upload, X, Star } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { ImageItem } from "../hooks/useProductForm";

export function ImagesSection({
  images,
  onChange,
}: {
  images: ImageItem[];
  onChange: (imgs: ImageItem[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const newImgs: ImageItem[] = Array.from(files)
      .slice(0, 6 - images.length)
      .map((f, i) => ({
        file: f,
        url: URL.createObjectURL(f),
        primary: images.length === 0 && i === 0,
      }));
    onChange([...images, ...newImgs]);
  }

  function remove(idx: number) {
    const updated = images.filter((_, i) => i !== idx);
    if (updated.length > 0 && !updated.some(im => im.primary))
      updated[0].primary = true;
    onChange(updated);
  }

  function setPrimary(idx: number) {
    onChange(images.map((im, i) => ({ ...im, primary: i === idx })));
  }

  return (
    <div className="flex items-start gap-3 flex-wrap">
      {images.map((img, idx) => (
        <div
          key={idx}
          className={cn(
            "relative h-24 w-24 rounded-xl overflow-hidden border-2 transition cursor-pointer group",
            img.primary
              ? "border-indigo-500"
              : "border-slate-200 hover:border-indigo-300"
          )}
          onClick={() => setPrimary(idx)}
        >
          <img src={img.url} alt="" className="h-full w-full object-cover" />
          {img.primary && (
            <div className="absolute top-1 right-1 rounded-full bg-indigo-600 px-1.5 py-0.5 flex items-center gap-0.5">
              <Star className="h-2.5 w-2.5 text-white fill-white" />
              <span className="text-[9px] text-white font-bold">الرئيسية</span>
            </div>
          )}
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              remove(idx);
            }}
            className="absolute top-1 left-1 h-5 w-5 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow"
          >
            <X className="h-3 w-3 text-slate-600" />
          </button>
        </div>
      ))}
      {images.length < 6 && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-24 w-24 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-400 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-500 transition cursor-pointer"
        >
          <Upload className="h-5 w-5" />
          <span className="text-[11px] font-medium">رفع صورة</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />
    </div>
  );
}
