/** Upload service — FastAPI endpoint: POST /api/upload (multipart/form-data) */
import { uploadFile, USE_MOCK_API } from "./api-client";
import type { UploadedFile } from "@/types";

export const ACCEPTED_TYPES = [".csv", ".xls", ".xlsx"];
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

export function validateFile(file: File): string | null {
  const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
  if (!ACCEPTED_TYPES.includes(ext)) return "Only CSV, XLS and XLSX files are supported.";
  if (file.size > MAX_UPLOAD_BYTES) return "File exceeds the 50 MB limit.";
  return null;
}

export const uploadService = {
  /** Mock upload that streams progress so the UI can show a realistic pipeline. */
  async upload(
    file: File,
    onProgress: (update: Partial<UploadedFile>) => void,
  ): Promise<UploadedFile> {
    const record: UploadedFile = {
      id: `up_${Date.now()}_${Math.round(Math.random() * 1000)}`,
      name: file.name,
      size: file.size,
      rows: 0,
      columns: 0,
      status: "uploading",
      progress: 0,
      uploadedAt: new Date().toISOString(),
    };

    if (!USE_MOCK_API) {
      onProgress({ status: "uploading", progress: 30 });
      const result = await uploadFile<UploadedFile>("/api/upload", file);
      onProgress(result);
      return result;
    }

    for (let progress = 15; progress <= 90; progress += 25) {
      await new Promise((r) => setTimeout(r, 260));
      onProgress({ progress, status: progress < 90 ? "uploading" : "parsing" });
    }
    await new Promise((r) => setTimeout(r, 500));
    const finished: UploadedFile = {
      ...record,
      status: "ready",
      progress: 100,
      rows: 800 + Math.round(Math.random() * 24_000),
      columns: 6 + Math.round(Math.random() * 12),
    };
    onProgress(finished);
    return finished;
  },
};
