/** Dashboard service — FastAPI endpoint: GET /api/dashboard */
import { delay, request, USE_MOCK_API } from "./api-client";
import { dashboardData } from "@/lib/mock-data";
import type { DashboardData } from "@/types";

export const dashboardService = {
  async get(dataSourceId?: string): Promise<DashboardData> {
    if (USE_MOCK_API) return delay(dashboardData, 500);
    const qs = dataSourceId ? `?data_source_id=${encodeURIComponent(dataSourceId)}` : "";
    return request<DashboardData>(`/api/dashboard${qs}`);
  },
};
