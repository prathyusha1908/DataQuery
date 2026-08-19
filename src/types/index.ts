export interface User {
  id: string;
  name: string;
  email: string;
  company?: string;
  role: "analyst" | "admin" | "viewer";
  createdAt: string;
}

export interface AuthSession {
  user: User;
  accessToken: string;
  expiresAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  name: string;
  company?: string;
}

export type ChartType = "bar" | "line" | "area" | "pie" | "none";

export interface QueryColumn {
  key: string;
  label: string;
  type: "string" | "number" | "currency" | "percent" | "date";
}

export type QueryRow = Record<string, string | number>;

export interface ChartSpec {
  type: ChartType;
  xKey: string;
  series: { key: string; label: string }[];
  title?: string;
}

export interface KpiMetric {
  label: string;
  value: string;
  delta?: number;
  hint?: string;
}

export interface QueryResult {
  sql: string;
  columns: QueryColumn[];
  rows: QueryRow[];
  chart?: ChartSpec;
  kpis?: KpiMetric[];
  rowCount: number;
  executionMs: number;
  dataSourceId: string;
}

export type WorkflowStage =
  | "idle"
  | "understanding"
  | "generating_sql"
  | "validating"
  | "executing"
  | "analyzing"
  | "complete"
  | "error";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  result?: QueryResult;
  insights?: string[];
  error?: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  messages: ChatMessage[];
}

export interface DataSource {
  id: string;
  name: string;
  type: "postgres" | "mysql" | "snowflake" | "csv" | "excel" | "bigquery";
  status: "connected" | "syncing" | "error";
  tables: number;
  rows: number;
  lastSyncedAt: string;
  host?: string;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  rows: number;
  columns: number;
  status: "uploading" | "parsing" | "ready" | "error";
  progress: number;
  uploadedAt: string;
  error?: string;
}

export interface SavedQuery {
  id: string;
  title: string;
  question: string;
  sql: string;
  dataSourceId: string;
  tags: string[];
  createdAt: string;
  lastRunAt?: string;
}

export interface HistoryEntry {
  id: string;
  question: string;
  sql: string;
  dataSourceId: string;
  status: "success" | "error";
  rowCount: number;
  executionMs: number;
  createdAt: string;
}

export interface DashboardData {
  kpis: KpiMetric[];
  revenueTrend: { month: string; revenue: number; orders: number }[];
  categoryMix: { category: string; revenue: number }[];
  topProducts: { product: string; revenue: number; units: number }[];
  regionSplit: { region: string; revenue: number }[];
  recentQueries: HistoryEntry[];
}

export interface AppSettings {
  theme: "light" | "dark" | "system";
  defaultDataSourceId: string;
  sqlAutoRun: boolean;
  showSqlByDefault: boolean;
  emailDigest: boolean;
  rowLimit: number;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
}
