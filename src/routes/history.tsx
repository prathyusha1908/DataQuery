import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SqlViewer } from "@/components/query/SqlViewer";
import { chatService } from "@/services/chat.service";
import { formatDateTime, formatNumber } from "@/lib/format";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Query History — DataQuery AI" },
      { name: "description", content: "Every question asked, the SQL generated, row counts and execution time." },
      { property: "og:title", content: "Query History — DataQuery AI" },
      { property: "og:description", content: "Audit trail of natural-language questions and generated SQL." },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { data, isLoading } = useQuery({ queryKey: ["history"], queryFn: chatService.history });

  return (
    <AppShell title="Query History" description="Full audit trail of questions and generated SQL.">
      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-40 rounded-xl" />)}</div>
      ) : (data?.length ?? 0) === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <History className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No queries yet — start a chat to build history.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {(data ?? []).map((entry) => (
            <Card key={entry.id} className="gap-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={entry.status === "success" ? "secondary" : "destructive"}>{entry.status}</Badge>
                <p className="min-w-0 flex-1 text-sm font-medium">{entry.question}</p>
                <span className="text-xs text-muted-foreground">
                  {formatNumber(entry.rowCount)} rows · {entry.executionMs} ms · {formatDateTime(entry.createdAt)}
                </span>
              </div>
              <SqlViewer sql={entry.sql} />
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
