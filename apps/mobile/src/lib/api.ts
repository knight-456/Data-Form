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

let refreshPromise: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${MOBILE_API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

/**
 * Shared HTTP client for apps/mobile targeting apps/api (/api/v1).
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

  const res = await fetch(`${MOBILE_API_BASE}${normalized}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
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

  return payload as T;
}
