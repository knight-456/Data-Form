export const MOBILE_API_BASE = (
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:3001/api/v1"
).replace(/\/$/, "");

export class MobileApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "MobileApiError";
    this.status = status;
  }
}

export type MobileUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export type MobileTask = {
  id: string;
  title: string;
  description: string;
  status: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  assigneeName: string;
  dueDate: string;
  tags: string[];
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
};

// In-memory token store (swap setters/getters with expo-secure-store on native builds)
let tokenPair: TokenPair | null = null;

export function setMobileTokens(tokens: TokenPair | null) {
  tokenPair = tokens;
}

export function getMobileTokens(): TokenPair | null {
  return tokenPair;
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${MOBILE_API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Type": "mobile",
      },
      body: JSON.stringify({ refreshToken: tokenPair?.refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) {
          tokenPair = null;
          return false;
        }
        const data = await res.json().catch(() => null);
        if (data?.tokens?.accessToken && data?.tokens?.refreshToken) {
          tokenPair = data.tokens;
        }
        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

/**
 * Shared HTTP client for apps/mobile targeting apps/api (/api/v1).
 * Uses Authorization: Bearer tokens (native) with cookie fallback (Expo Web).
 * Never import @repo/db or @repo/ai directly inside the mobile bundle.
 */
export async function mobileApiFetch<T>(
  path: string,
  options: RequestInit = {},
  allowRefresh = true
): Promise<T> {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const isAuth =
    normalized.startsWith("/auth/login") ||
    normalized.startsWith("/auth/refresh") ||
    normalized.startsWith("/auth/logout");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Client-Type": "mobile",
    ...((options.headers as Record<string, string>) || {}),
  };

  if (tokenPair?.accessToken) {
    headers.Authorization = `Bearer ${tokenPair.accessToken}`;
  }

  const res = await fetch(`${MOBILE_API_BASE}${normalized}`, {
    ...options,
    credentials: "include",
    headers,
  });

  if (res.status === 401 && allowRefresh && !isAuth) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return mobileApiFetch<T>(path, options, false);
    }
  }

  const payload = await res.json().catch(() => null);
  if (!res.ok || (payload && payload.success === false)) {
    throw new MobileApiError(
      payload?.error || `Request failed (${res.status})`,
      res.status
    );
  }

  if (normalized === "/auth/login" && payload?.tokens?.accessToken) {
    tokenPair = payload.tokens;
  } else if (normalized === "/auth/logout") {
    tokenPair = null;
  }

  return payload as T;
}
