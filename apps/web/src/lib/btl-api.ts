export const BTL_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1"
).replace(/\/$/, "");

export class BtlApiError extends Error {
  status: number;
  issues?: Array<{ path: string; message: string }>;

  constructor(
    message: string,
    status: number,
    issues?: Array<{ path: string; message: string }>
  ) {
    super(message);
    this.name = "BtlApiError";
    this.status = status;
    this.issues = issues;
  }
}

let inFlightRefresh: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (!inFlightRefresh) {
    inFlightRefresh = fetch(`${BTL_API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        inFlightRefresh = null;
      });
  }
  return inFlightRefresh;
}

export async function btlApiFetch<T>(
  path: string,
  options: RequestInit = {},
  allowRefresh = true
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const isAuthEndpoint =
    normalizedPath.startsWith("/auth/login") ||
    normalizedPath.startsWith("/auth/register") ||
    normalizedPath.startsWith("/auth/refresh") ||
    normalizedPath.startsWith("/auth/logout");

  const res = await fetch(`${BTL_API_BASE}${normalizedPath}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (res.status === 401 && allowRefresh && !isAuthEndpoint) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return btlApiFetch<T>(path, options, false);
    }
  }

  const payload = await res.json().catch(() => null);

  if (!res.ok || (payload && payload.success === false)) {
    throw new BtlApiError(
      payload?.error || `Request failed (${res.status})`,
      res.status,
      payload?.issues
    );
  }

  return payload as T;
}
