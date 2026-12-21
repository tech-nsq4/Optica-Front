import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { useHasPermission } from "@/admin/hooks/usePermissions";
import {
  useImportTemplate,
  useUploadImport,
  useImportJob,
  useConfirmImport,
} from "@/admin/hooks/useImport";
import { importService } from "@/admin/services/import.service";
import { ImportHeader, TemplateInfo, UploadZone, ImportJobStatus } from "./components";

export function ProductImportPage() {
  const canImport = useHasPermission("import.products");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importId, setImportId] = useState<number | null>(null);

  const { data: templateData, isLoading: templateLoading, isError: templateError } = useImportTemplate();
  const { data: jobData, isLoading: jobLoading } = useImportJob(importId);
  const uploadMutation = useUploadImport();
  const confirmMutation = useConfirmImport();

  const template = templateData?.data;
  const job = jobData?.data;

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      const response = await uploadMutation.mutateAsync(selectedFile);
      setImportId(response.data.import.id);
      setSelectedFile(null);
    } catch (error) {
      console.error("Upload failed:", error);
    }
  };

  const handleConfirm = async () => {
    if (!importId) return;

    try {
      await confirmMutation.mutateAsync(importId);
    } catch (error) {
      console.error("Confirm failed:", error);
    }
  };

  const handleReset = () => {
    setImportId(null);
    setSelectedFile(null);
    uploadMutation.reset();
    confirmMutation.reset();
  };

  const handleDownloadTemplate = () => {
    const url = importService.downloadTemplateCSV();
    window.open(url, "_blank");
  };

  if (!canImport) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20" dir="rtl">
        <p className="text-sm text-slate-500">ليس لديك صلاحية لاستيراد المنتجات</p>
      </div>
    );
  }

  return (
    <div className="p-5 w-full min-h-full" dir="rtl">
      {/* Header */}
      <ImportHeader />

      {/* Template Error banner */}
      {templateError && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4" />
            <span>
              فشل تحميل قالب الاستيراد. تأكد من اتصالك بالإنترنت أو تواصل مع الدعم الفني.
            </span>
          </div>
        </div>
      )}

      {/* Error banner */}
      {(uploadMutation.isError || confirmMutation.isError) && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4" />
            <span>
              {uploadMutation.isError
                ? "فشل رفع الملف. تحقق من صيغة الملف وحاول مرة أخرى."
                : "فشل تأكيد الاستيراد. حاول مرة أخرى."}
            </span>
          </div>
        </div>
      )}

      {/* Success banner */}
      {job?.status === "confirmed" && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-600">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>تم تأكيد الاستيراد بنجاح. تم إضافة المنتجات للمخزون.</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Template Info */}
        <div className="space-y-5">
          <TemplateInfo
            template={template}
            isLoading={templateLoading}
            onDownload={handleDownloadTemplate}
          />
        </div>

        {/* Right: Upload & Status */}
        <div className="space-y-5">
          {!importId ? (
            <UploadZone
              selectedFile={selectedFile}
              onFileSelect={handleFileSelect}
              onUpload={handleUpload}
              onCancel={() => setSelectedFile(null)}
              isUploading={uploadMutation.isPending}
            />
          ) : (
            <ImportJobStatus
              job={job}
              isLoading={jobLoading}
              onConfirm={handleConfirm}
              onReset={handleReset}
              isConfirming={confirmMutation.isPending}
            />
          )}
        </div>
      </div>
    </div>
  );
}
