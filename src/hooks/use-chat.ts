import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { chatService } from "@/services/chat.service";
import type { ChatMessage, WorkflowStage } from "@/types";

const STAGES: { stage: WorkflowStage; label: string; ms: number }[] = [
  { stage: "understanding", label: "Understanding your question", ms: 550 },
  { stage: "generating_sql", label: "Generating SQL", ms: 750 },
  { stage: "validating", label: "Validating query safety", ms: 400 },
  { stage: "executing", label: "Executing against the database", ms: 700 },
  { stage: "analyzing", label: "Analyzing results", ms: 600 },
];

export const WORKFLOW_STAGES = STAGES;

export function useChat(dataSourceId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [stage, setStage] = useState<WorkflowStage>("idle");
  const [busy, setBusy] = useState(false);
  const counter = useRef(0);

  const reset = useCallback(() => {
    setMessages([]);
    setStage("idle");
  }, []);

  const send = useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      if (!trimmed || busy) return;
      counter.current += 1;

      const userMessage: ChatMessage = {
        id: `u_${Date.now()}_${counter.current}`,
        role: "user",
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setBusy(true);

      try {
        for (const step of STAGES) {
          setStage(step.stage);
          await new Promise((r) => setTimeout(r, step.ms));
        }
        const { message } = await chatService.ask({ question: trimmed, dataSourceId });
        setMessages((prev) => [...prev, message]);
        setStage("complete");
      } catch (error) {
        const message = error instanceof Error ? error.message : "The query could not be completed.";
        setStage("error");
        setMessages((prev) => [
          ...prev,
          {
            id: `e_${Date.now()}`,
            role: "assistant",
            content: "I couldn't complete that analysis.",
            createdAt: new Date().toISOString(),
            error: message,
          },
        ]);
        toast.error("Query failed", { description: message });
      } finally {
        setBusy(false);
      }
    },
    [busy, dataSourceId],
  );

  return { messages, stage, busy, send, reset };
}
