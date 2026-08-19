import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileSpreadsheet, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ACCEPTED_TYPES, uploadService, validateFile } from "@/services/upload.service";
import { formatBytes, formatNumber } from "@/lib/format";
import type { UploadedFile } from "@/types";

export const Route = createFileRoute("/upload")({
  head: () => ({
    meta: [
      { title: "Upload Data — DataQuery AI" },
      { name: "description", content: "Upload CSV or Excel files and query them instantly in natural language." },
      { property: "og:title", content: "Upload Data — DataQuery AI" },
      { property: "og:description", content: "Drop a CSV or Excel file and start asking questions." },
    ],
  }),
  component: UploadPage,
});

function UploadPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const handleFiles = async (list: FileList | null) => {
    const file = list?.[0];
    if (!file) return;
    const error = validateFile(file);
    if (error) {
      toast.error("File rejected", { description: error });
      return;
    }
    let current: UploadedFile | null = null;
    await uploadService.upload(file, (update) => {
      setFiles((prev) => {
        if (!current) {
          current = {
            id: `up_${Date.now()}`,
            name: file.name,
            size: file.size,
            rows: 0,
            columns: 0,
            status: "uploading",
            progress: 0,
            uploadedAt: new Date().toISOString(),
            ...update,
          } as UploadedFile;
          return [current, ...prev];
        }
        return prev.map((f) => (f.id === current?.id ? { ...f, ...update } : f));
      });
    });
    toast.success("File ready", { description: `${file.name} is queryable from the AI chat.` });
  };

  return (
    <AppShell title="Upload Data" description="CSV, XLS and XLSX up to 50 MB.">
      <div className="space-y-5">
        <Card
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); void handleFiles(e.dataTransfer.files); }}
          className={`flex flex-col items-center gap-3 border-2 border-dashed p-12 text-center transition-colors ${dragging ? "border-primary bg-accent/40" : ""}`}
        >
          <UploadCloud className="size-9 text-primary" />
          <div>
            <p className="font-medium">Drag and drop your file here</p>
            <p className="text-sm text-muted-foreground">Supported: {ACCEPTED_TYPES.join(", ")}</p>
          </div>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={ACCEPTED_TYPES.join(",")}
            onChange={(e) => void handleFiles(e.target.files)}
          />
          <Button variant="secondary" onClick={() => inputRef.current?.click()}>Browse files</Button>
        </Card>

        {files.length > 0 && (
          <div className="space-y-3">
            {files.map((file) => (
              <Card key={file.id} className="gap-2 p-4">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="size-5 text-primary" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(file.size)}
                      {file.status === "ready" && ` · ${formatNumber(file.rows)} rows · ${file.columns} columns`}
                    </p>
                  </div>
                  <Badge variant={file.status === "ready" ? "secondary" : "outline"}>{file.status}</Badge>
                </div>
                {file.status !== "ready" && <Progress value={file.progress} />}
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
