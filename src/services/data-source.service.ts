/** Data source service — FastAPI endpoints: GET/POST/DELETE /api/data-sources */
import { delay, request, USE_MOCK_API } from "./api-client";
import { dataSources } from "@/lib/mock-data";
import type { DataSource } from "@/types";

export interface CreateDataSourcePayload {
  name: string;
  type: DataSource["type"];
  host?: string;
  database?: string;
  username?: string;
  /** Sent once over TLS to the backend, stored encrypted server-side. Never persisted in the browser. */
  password?: string;
}

const store: DataSource[] = [...dataSources];

export const dataSourceService = {
  async list(): Promise<DataSource[]> {
    if (USE_MOCK_API) return delay([...store], 400);
    return request<DataSource[]>("/api/data-sources");
  },

  async create(payload: CreateDataSourcePayload): Promise<DataSource> {
    if (USE_MOCK_API) {
      const created: DataSource = {
        id: `ds_${Date.now()}`,
        name: payload.name,
        type: payload.type,
        status: "syncing",
        tables: 0,
        rows: 0,
        lastSyncedAt: new Date().toISOString(),
        ...(payload.host ? { host: payload.host } : {}),
      };
      store.unshift(created);
      return delay(created, 900);
    }
    return request<DataSource>("/api/data-sources", { method: "POST", body: payload });
  },

  async test(id: string): Promise<{ ok: boolean; latencyMs: number }> {
    if (USE_MOCK_API) return delay({ ok: true, latencyMs: 42 }, 800);
    return request(`/api/data-sources/${id}/test`, { method: "POST" });
  },

  async remove(id: string): Promise<void> {
    if (USE_MOCK_API) {
      const index = store.findIndex((d) => d.id === id);
      if (index >= 0) store.splice(index, 1);
      await delay(null, 400);
      return;
    }
    await request<void>(`/api/data-sources/${id}`, { method: "DELETE" });
  },
};
