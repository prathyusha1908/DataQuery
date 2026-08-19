import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { MessageSquarePlus, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { ChatMessageBubble } from "@/components/chat/ChatMessageBubble";
import { WorkflowStatus } from "@/components/chat/WorkflowStatus";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useChat } from "@/hooks/use-chat";
import { chatService } from "@/services/chat.service";
import { dataSourceService } from "@/services/data-source.service";
import { DEFAULT_DATA_SOURCE_ID, suggestedQuestions } from "@/lib/mock-data";
import { formatRelativeTime } from "@/lib/format";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Chat — DataQuery AI" },
      {
        name: "description",
        content:
          "Ask business questions in plain English and get SQL, tables, charts and insights from your database.",
      },
      { property: "og:title", content: "AI Chat — DataQuery AI" },
      {
        property: "og:description",
        content: "Natural language to SQL analytics with instant charts and insights.",
      },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  const [dataSourceId, setDataSourceId] = useState(DEFAULT_DATA_SOURCE_ID);
  const [input, setInput] = useState("");
  const [running, setRunning] = useState(false);
  const { messages, stage, busy, send, reset } = useChat(dataSourceId);
  const bottomRef = useRef<HTMLDivElement>(null);

  const sources = useQuery({ queryKey: ["data-sources"], queryFn: dataSourceService.list });
  const conversations = useQuery({ queryKey: ["conversations"], queryFn: chatService.conversations });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, stage]);

  const runSql = async (sql: string) => {
    setRunning(true);
    try {
      const result = await chatService.runQuery(sql, dataSourceId);
      toast.success("Query executed", {
        description: `${result.rowCount} rows in ${result.executionMs} ms`,
      });
    } catch (error) {
      const message =
        typeof error === "object" && error && "message" in error
          ? String((error as { message: string }).message)
          : "Execution failed.";
      toast.error("Query rejected", { description: message });
    } finally {
      setRunning(false);
    }
  };

  const submit = () => {
    const value = input;
    setInput("");
    void send(value);
  };

  return (
    <AppShell
      title="AI Chat"
      description="Ask your data. Get intelligent answers."
      actions={
        <Button variant="outline" size="sm" onClick={reset} className="hidden sm:inline-flex">
          <MessageSquarePlus className="size-3.5" />
          <span className="ml-1.5">New chat</span>
        </Button>
      }
    >
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <div className="flex min-h-[calc(100vh-9rem)] flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Select value={dataSourceId} onValueChange={setDataSourceId}>
              <SelectTrigger className="w-full sm:w-72">
                <SelectValue placeholder="Select data source" />
              </SelectTrigger>
              <SelectContent>
                {(sources.data ?? []).map((source) => (
                  <SelectItem key={source.id} value={source.id}>
                    {source.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="size-3" /> gpt-sql-analyst
            </Badge>
          </div>

          <div className="flex-1 space-y-5">
            {messages.length === 0 && stage === "idle" && (
              <Card className="grid-backdrop border-dashed p-8 text-center">
                <Sparkles className="mx-auto size-8 text-primary" />
                <h2 className="mt-3 font-display text-xl font-semibold">
                  Ask your data. Get intelligent answers.
                </h2>
                <p className="mx-auto mt-1 max-w-lg text-sm text-muted-foreground">
                  DataQuery AI translates plain-English business questions into validated SQL, runs
                  them against your warehouse, and explains the results with charts and insights.
                </p>
                <div className="mx-auto mt-5 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                  {suggestedQuestions.map((question) => (
                    <button
                      key={question}
                      onClick={() => void send(question)}
                      className="rounded-lg border border-border bg-card px-3 py-2.5 text-left text-sm transition-colors hover:border-primary/50 hover:bg-accent/50"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </Card>
            )}

            {messages.map((message) => (
              <ChatMessageBubble
                key={message.id}
                message={message}
                onRunSql={runSql}
                running={running}
              />
            ))}

            {busy && (
              <div className="flex gap-3">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-gradient-brand">
                  <Sparkles className="size-4 text-primary-foreground" />
                </span>
                <div className="min-w-0 flex-1 space-y-3">
                  <WorkflowStatus stage={stage} />
                  <Skeleton className="h-20 w-full rounded-xl" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="sticky bottom-0 -mx-4 border-t border-border bg-background/90 px-4 py-3 backdrop-blur md:-mx-6 md:px-6">
            {messages.length > 0 && (
              <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
                {suggestedQuestions.slice(0, 4).map((q) => (
                  <button
                    key={q}
                    disabled={busy}
                    onClick={() => void send(q)}
                    className="shrink-0 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-end gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    submit();
                  }
                }}
                placeholder="e.g. Show me the top 5 products by revenue"
                className="max-h-40 min-h-[52px] resize-none bg-card"
              />
              <Button size="lg" disabled={busy || !input.trim()} onClick={submit}>
                <Send className="size-4" />
              </Button>
            </div>
            <p className="mt-1.5 text-[0.7rem] text-muted-foreground">
              Only read-only SELECT statements are executed. Results are capped at 1,000 rows.
            </p>
          </div>
        </div>

        <aside className="hidden xl:block">
          <Card className="sticky top-24 gap-3 p-4">
            <h3 className="text-sm font-semibold">Chat history</h3>
            {conversations.isLoading ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : (
              <ScrollArea className="h-[420px] pr-2">
                <div className="space-y-1.5">
                  {(conversations.data ?? []).map((conversation) => (
                    <button
                      key={conversation.id}
                      onClick={() =>
                        toast.info("Demo mode", {
                          description: "Stored conversations load from /api/chat/history in production.",
                        })
                      }
                      className="w-full rounded-lg border border-transparent px-3 py-2 text-left transition-colors hover:border-border hover:bg-accent/40"
                    >
                      <p className="truncate text-sm font-medium">{conversation.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {conversation.messageCount} messages ·{" "}
                        {formatRelativeTime(conversation.updatedAt)}
                      </p>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            )}
          </Card>
        </aside>
      </div>
    </AppShell>
  );
}
