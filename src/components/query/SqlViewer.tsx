import { useState } from "react";
import { Check, Copy, Play, ShieldCheck, ShieldAlert, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { validateSql } from "@/lib/sql-safety";
import { cn } from "@/lib/utils";

const KEYWORDS =
  /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|LIMIT|JOIN|LEFT JOIN|INNER JOIN|ON|AND|OR|AS|SUM|COUNT|DISTINCT|CASE|WHEN|THEN|END|DATE|DATE_TRUNC|EXTRACT|ROUND|NULLIF|TO_CHAR|WITH|DESC|ASC|HAVING)\b/g;

function highlight(sql: string) {
  return sql.split("\n").map((line, i) => {
    if (line.trim().startsWith("--")) {
      return (
        <div key={i} className="text-muted-foreground italic">
          {line}
        </div>
      );
    }
    const parts = line.split(KEYWORDS);
    return (
      <div key={i}>
        {parts.map((part, j) =>
          KEYWORDS.test(part) ? (
            <span key={j} className="font-semibold text-primary">
              {part}
            </span>
          ) : (
            <span key={j}>{part}</span>
          ),
        )}
      </div>
    );
  });
}

export function SqlViewer({
  sql,
  executionMs,
  onRun,
  running,
  className,
}: {
  sql: string;
  executionMs?: number | undefined;
  onRun?: ((sql: string) => void) | undefined;
  running?: boolean | undefined;
  className?: string | undefined;
}) {
  const [copied, setCopied] = useState(false);
  const validation = validateSql(sql);

  const copy = async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    toast.success("SQL copied to clipboard");
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}>
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/50 px-3 py-2">
        <span className="font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Generated SQL
        </span>
        {validation.safe ? (
          <Badge variant="outline" className="gap-1 border-success/40 text-success">
            <ShieldCheck className="size-3" /> Read-only
          </Badge>
        ) : (
          <Badge variant="outline" className="gap-1 border-destructive/40 text-destructive">
            <ShieldAlert className="size-3" /> Blocked
          </Badge>
        )}
        {executionMs !== undefined && (
          <span className="text-xs text-muted-foreground">{executionMs} ms</span>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <Button size="sm" variant="ghost" onClick={copy}>
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            <span className="ml-1.5 hidden sm:inline">Copy</span>
          </Button>
          {onRun && (
            <Button
              size="sm"
              variant="secondary"
              disabled={!validation.safe || running}
              onClick={() => onRun(sql)}
            >
              <Play className="size-3.5" />
              <span className="ml-1.5 hidden sm:inline">{running ? "Running…" : "Run"}</span>
            </Button>
          )}
        </div>
      </div>
      <pre className="max-h-72 overflow-auto px-4 py-3 font-mono text-[0.78rem] leading-relaxed">
        {highlight(sql)}
      </pre>
      {(!validation.safe || validation.warnings.length > 0) && (
        <div className="space-y-1 border-t border-border bg-muted/40 px-4 py-2">
          {!validation.safe && (
            <p className="flex items-center gap-1.5 text-xs text-destructive">
              <ShieldAlert className="size-3.5" /> {validation.reason}
            </p>
          )}
          {validation.warnings.map((w) => (
            <p key={w} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <TriangleAlert className="size-3.5 text-warning" /> {w}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
