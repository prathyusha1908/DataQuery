/**
 * Chat + query service.
 *
 * FastAPI endpoints:
 *   POST /api/chat          -> natural language question => answer + SQL + rows
 *   POST /api/query         -> execute (or re-execute) a validated SQL statement
 *   GET  /api/chat/history  -> conversation list
 */
import { delay, request, USE_MOCK_API } from "./api-client";
import { conversationHistory, fallbackAnswer, matchDemoAnswer, queryHistory } from "@/lib/mock-data";
import { validateSql } from "@/lib/sql-safety";
import type { ChatMessage, Conversation, HistoryEntry, QueryResult } from "@/types";

export interface ChatRequest {
  question: string;
  dataSourceId: string;
  conversationId?: string;
}

export interface ChatResponse {
  message: ChatMessage;
  conversationId: string;
}

export const chatService = {
  async ask({ question, dataSourceId, conversationId }: ChatRequest): Promise<ChatResponse> {
    if (USE_MOCK_API) {
      const demo = matchDemoAnswer(question) ?? fallbackAnswer(question);
      const result: QueryResult = { ...demo.result, dataSourceId };
      const message: ChatMessage = {
        id: `msg_${Date.now()}`,
        role: "assistant",
        content: demo.answer,
        createdAt: new Date().toISOString(),
        result,
        insights: demo.insights,
      };
      queryHistory.unshift({
        id: `h_${Date.now()}`,
        question,
        sql: result.sql,
        dataSourceId,
        status: "success",
        rowCount: result.rowCount,
        executionMs: result.executionMs,
        createdAt: new Date().toISOString(),
      });
      return delay({ message, conversationId: conversationId ?? "conv_live" }, 400);
    }
    return request<ChatResponse>("/api/chat", {
      method: "POST",
      body: { question, data_source_id: dataSourceId, conversation_id: conversationId },
    });
  },

  async runQuery(sql: string, dataSourceId: string): Promise<QueryResult> {
    const validation = validateSql(sql);
    if (!validation.safe) {
      throw { status: 400, code: "unsafe_sql", message: validation.reason ?? "Unsafe SQL." };
    }
    if (USE_MOCK_API) {
      const demo = fallbackAnswer("re-run");
      return delay({ ...demo.result, sql, dataSourceId, executionMs: 120 + Math.round(Math.random() * 180) }, 700);
    }
    return request<QueryResult>("/api/query", {
      method: "POST",
      body: { sql, data_source_id: dataSourceId },
    });
  },

  async conversations(): Promise<Conversation[]> {
    if (USE_MOCK_API) return delay(conversationHistory, 300);
    return request<Conversation[]>("/api/chat/history");
  },

  async history(): Promise<HistoryEntry[]> {
    if (USE_MOCK_API) return delay([...queryHistory], 350);
    return request<HistoryEntry[]>("/api/chat/history?type=queries");
  },
};
