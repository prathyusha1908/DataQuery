/** Auth service — FastAPI endpoints: /api/auth/login, /api/auth/register, /api/auth/me */
import { delay, request, setAccessToken, USE_MOCK_API } from "./api-client";
import { DEMO_USER } from "@/lib/mock-data";
import type { AuthSession, LoginPayload, RegisterPayload, User } from "@/types";

const USER_STORAGE_KEY = "dqai.user";

function persist(session: AuthSession) {
  setAccessToken(session.accessToken);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
  }
  return session;
}

function mockSession(user: User): AuthSession {
  return {
    user,
    accessToken: `demo.${btoa(user.email)}.${Date.now()}`,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 8).toISOString(),
  };
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthSession> {
    if (USE_MOCK_API) {
      if (!payload.email.includes("@") || payload.password.length < 6) {
        throw { status: 401, code: "invalid_credentials", message: "Invalid email or password." };
      }
      const user: User = { ...DEMO_USER, email: payload.email };
      return persist(await delay(mockSession(user), 700));
    }
    return persist(await request<AuthSession>("/api/auth/login", { method: "POST", body: payload, auth: false }));
  },

  async register(payload: RegisterPayload): Promise<AuthSession> {
    if (USE_MOCK_API) {
      const user: User = {
        ...DEMO_USER,
        id: `usr_${Date.now()}`,
        name: payload.name,
        email: payload.email,
        ...(payload.company ? { company: payload.company } : {}),
        createdAt: new Date().toISOString(),
      };
      return persist(await delay(mockSession(user), 800));
    }
    return persist(
      await request<AuthSession>("/api/auth/register", { method: "POST", body: payload, auth: false }),
    );
  },

  async me(): Promise<User | null> {
    if (USE_MOCK_API) {
      if (typeof window === "undefined") return null;
      const raw = window.localStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    }
    return request<User>("/api/auth/me");
  },

  logout() {
    setAccessToken(null);
    if (typeof window !== "undefined") window.localStorage.removeItem(USER_STORAGE_KEY);
  },
};
