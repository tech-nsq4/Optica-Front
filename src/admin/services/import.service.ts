import { api } from "@/shared/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ImportTemplate {
  headers: string[];
  sample: string[][];
  notes: string[];
}

export interface ImportJob {
  id: number;
  subscriber_id: number;
  user_id: number;
  type: string;
  status: "pending" | "confirmed" | "failed";
  file_name: string;
  total_rows: number;
  processed_rows: number;
  errors: string | null;
  created_at: string;
  updated_at: string;
}

// ─── Response Types ───────────────────────────────────────────────────────────

export interface ImportTemplateResponse {
  message: string;
  data: ImportTemplate;
}

export interface ImportJobResponse {
  message: string;
  data: ImportJob;
}

export interface UploadImportResponse {
  message: string;
  data: {
    import: ImportJob;
  };
}

export interface ConfirmImportResponse {
  message: string;
  data: {
    import: ImportJob;
  };
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const importService = {
  /**
   * GET /subscriber/products/import/template
   * Get import template metadata
   */
  getTemplate: () =>
    api.get<ImportTemplateResponse>("subscriber/products/import/template"),

  /**
   * GET /subscriber/products/import/template.csv
   * Download CSV template
   */
  downloadTemplateCSV: () => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
    const prefix = import.meta.env.VITE_API_PREFIX || "/api/v1";
    return `${baseUrl}${prefix}/subscriber/products/import/template.csv`;
  },

  /**
   * POST /subscriber/products/import
   * Upload CSV file for import
   */
  uploadImport: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post<UploadImportResponse>("subscriber/products/import", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  /**
   * GET /subscriber/imports/:id
   * Show import job details
   */
  getImportJob: (id: number) =>
    api.get<ImportJobResponse>(`subscriber/imports/${id}`),

  /**
   * POST /subscriber/imports/:id/confirm
   * Confirm and process import job
   */
  confirmImport: (id: number) =>
    api.post<ConfirmImportResponse>(`subscriber/imports/${id}/confirm`, {}),
};
