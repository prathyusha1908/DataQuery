/**
 * Thin fetch wrapper for the DataQuery AI backend (FastAPI).
 *
 * Architecture notes
 * ------------------
 * - No API keys or provider credentials ever live in the frontend. The browser
 *   only ever holds a short-lived session access token issued by the backend.
 * - The base URL comes from `VITE_API_BASE_URL` so the same build can target
 *   local FastAPI (http://localhost:8000), staging, or production.
 * - Every call goes through `request()` so auth headers, JSON parsing, and
 *   error normalisation stay in one place.
 * - While `VITE_USE_MOCK_API` is enabled (the default for this demo), the
 *   service layer resolves against the local mock adapters instead of network
 *   calls. Flipping the flag switches the whole app onto the real API without
 *   touching any component.
 */
import type { ApiError } from "@/types";

export const API_BASE_URL =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined) ?? "http://localhost:8000";

export const USE_MOCK_API =
  ((import.meta.env["VITE_USE_MOCK_API"] as string | undefined) ?? "true") !== "false";

const TOKEN_STORAGE_KEY = "dqai.access_token";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function isApiError(value: unknown): value is ApiError {
  return typeof value === "object" && value !== null && "status" in value && "message" in value;
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, auth = true, headers, ...rest } = options;
  const token = auth ? getAccessToken() : null;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers ?? {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    const error: ApiError = {
      status: response.status,
      code: (detail as { code?: string } | null)?.code ?? "request_failed",
      message:
        (detail as { detail?: string; message?: string } | null)?.detail ??
        (detail as { message?: string } | null)?.message ??
        response.statusText,
    };
    throw error;
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

/** Multipart upload helper — used by the CSV / Excel upload flow. */
export async function uploadFile<T>(path: string, file: File, extra?: Record<string, string>) {
  const form = new FormData();
  form.append("file", file);
  Object.entries(extra ?? {}).forEach(([k, v]) => form.append(k, v));
  const token = getAccessToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  if (!response.ok) {
    throw { status: response.status, code: "upload_failed", message: response.statusText } as ApiError;
  }
  return (await response.json()) as T;
}

/** Simulated latency for the mock adapters, so loading states are visible. */
export function delay<T>(value: T, ms = 600): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}
