/** Saved queries service — FastAPI endpoints: GET/POST/DELETE /api/saved-queries */
import { delay, request, USE_MOCK_API } from "./api-client";
import { savedQueries } from "@/lib/mock-data";
import type { SavedQuery } from "@/types";

const store: SavedQuery[] = [...savedQueries];

export interface CreateSavedQueryPayload {
  title: string;
  question: string;
  sql: string;
  dataSourceId: string;
  tags?: string[];
}

export const savedQueryService = {
  async list(): Promise<SavedQuery[]> {
    if (USE_MOCK_API) return delay([...store], 350);
    return request<SavedQuery[]>("/api/saved-queries");
  },

  async create(payload: CreateSavedQueryPayload): Promise<SavedQuery> {
    if (USE_MOCK_API) {
      const created: SavedQuery = {
        id: `sq_${Date.now()}`,
        title: payload.title,
        question: payload.question,
        sql: payload.sql,
        dataSourceId: payload.dataSourceId,
        tags: payload.tags ?? [],
        createdAt: new Date().toISOString(),
      };
      store.unshift(created);
      return delay(created, 400);
    }
    return request<SavedQuery>("/api/saved-queries", { method: "POST", body: payload });
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK_API) {
      const index = store.findIndex((q) => q.id === id);
      if (index >= 0) store.splice(index, 1);
      await delay(null, 300);
      return;
    }
    await request<void>(`/api/saved-queries/${id}`, { method: "DELETE" });
  },
};
