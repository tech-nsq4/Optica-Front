import { useRef } from "react";
import { Upload, FileText, X, Loader2 } from "lucide-react";

const SHADOW = "0 1px 3px 0 rgb(0 0 0 / .06), 0 1px 2px -1px rgb(0 0 0 / .04)";

interface UploadZoneProps {
  selectedFile: File | null;
  onFileSelect: (file: File) => void;
  onUpload: () => void;
  onCancel: () => void;
  isUploading: boolean;
}

export function UploadZone({
  selectedFile,
  onFileSelect,
  onUpload,
  onCancel,
  isUploading,
}: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.type === "text/csv" || file.name.endsWith(".csv"))) {
      onFileSelect(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div
      className="rounded-2xl bg-white p-6 border border-slate-100"
      style={{ boxShadow: SHADOW }}
    >
      <h2 className="text-lg font-semibold text-slate-900 mb-5">رفع الملف</h2>

      {!selectedFile ? (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-indigo-50">
              <Upload className="h-8 w-8 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 mb-1">
                اسحب وأفلت ملف CSV هنا
              </p>
              <p className="text-xs text-slate-500">أو انقر للاختيار من جهازك</p>
            </div>
            <p className="text-xs text-slate-400">صيغة CSV فقط</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileInputChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Selected file */}
          <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4 border border-slate-200">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-sm font-medium text-slate-900">{selectedFile.name}</p>
                <p className="text-xs text-slate-500">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
              </div>
            </div>
            <button
              onClick={onCancel}
              disabled={isUploading}
              className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50"
            >
              <X className="h-4 w-4 text-slate-600" />
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onUpload}
              disabled={isUploading}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جاري الرفع...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  رفع الملف
                </>
              )}
            </button>
            <button
              onClick={onCancel}
              disabled={isUploading}
              className="px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
