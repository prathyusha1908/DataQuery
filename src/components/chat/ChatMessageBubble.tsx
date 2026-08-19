import { AlertCircle, Bookmark, Lightbulb, Sparkles, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { Markdown } from "@/components/chat/Markdown";
import { KpiCard } from "@/components/query/KpiCard";
import { ResultChart } from "@/components/query/ResultChart";
import { ResultTable } from "@/components/query/ResultTable";
import { SqlViewer } from "@/components/query/SqlViewer";
import { Button } from "@/components/ui/button";
import { savedQueryService } from "@/services/saved-query.service";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types";

export function ChatMessageBubble({
  message,
  onRunSql,
  running,
}: {
  message: ChatMessage;
  onRunSql?: (sql: string) => void;
  running?: boolean;
}) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end gap-3">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-soft">
          {message.content}
        </div>
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <UserIcon className="size-4" />
        </span>
      </div>
    );
  }

  const save = async () => {
    if (!message.result) return;
    await savedQueryService.create({
      title: message.result.chart?.title ?? "Saved analysis",
      question: message.content.slice(0, 120),
      sql: message.result.sql,
      dataSourceId: message.result.dataSourceId,
      tags: ["chat"],
    });
    toast.success("Query saved", { description: "Find it under Saved Queries." });
  };

  return (
    <div className="flex gap-3">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-gradient-brand text-primary-foreground">
        <Sparkles className="size-4" />
      </span>
      <div className={cn("min-w-0 flex-1 space-y-4")}>
        <div className="rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3 shadow-soft">
          {message.error ? (
            <p className="flex items-start gap-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {message.error}
            </p>
          ) : (
            <Markdown content={message.content} />
          )}
        </div>

        {message.result?.kpis && message.result.kpis.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-3">
            {message.result.kpis.map((kpi) => (
              <KpiCard key={kpi.label} metric={kpi} />
            ))}
          </div>
        )}

        {message.result && (
          <SqlViewer
            sql={message.result.sql}
            executionMs={message.result.executionMs}
            onRun={onRunSql}
            running={running}
          />
        )}

        {message.result?.chart && (
          <ResultChart spec={message.result.chart} rows={message.result.rows} />
        )}

        {message.result && (
          <ResultTable columns={message.result.columns} rows={message.result.rows} />
        )}

        {message.insights && message.insights.length > 0 && (
          <div className="rounded-xl border border-border bg-accent/40 p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent-foreground">
              <Lightbulb className="size-3.5" /> Key insights
            </p>
            <ul className="space-y-1.5 text-sm text-accent-foreground/90">
              {message.insights.map((insight) => (
                <li key={insight} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  {insight}
                </li>
              ))}
            </ul>
          </div>
        )}

        {message.result && (
          <Button size="sm" variant="outline" onClick={save}>
            <Bookmark className="size-3.5" />
            <span className="ml-1.5">Save this query</span>
          </Button>
        )}
      </div>
    </div>
  );
}
