const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface RequestOptions extends RequestInit {
  data?: unknown;
  /**
   * Skip the silent-refresh attempt on 401 and surface the error directly.
   * Used for entry points (e.g. /login) where no session context exists, so
   * an anonymous first visit does not produce refresh-attempt console noise.
   */
  skipRefresh?: boolean;
  /**
   * Internal chain marker: once a request has been retried after a refresh
   * attempt, a second 401 must surface as an error instead of triggering
   * another refresh. Bounds every call chain to at most one refresh attempt.
   */
  _refreshAttempted?: boolean;
  /**
   * Skip the short-lived L1 GET cache and always hit the network.
   */
  skipCache?: boolean;
}

// Fast L1 GET cache + in-flight request deduplication.
// Eliminates redundant StrictMode double-fetches and makes tab switching instant.
// Any mutating call (POST/PATCH/PUT/DELETE) clears cached GET entries immediately.
const GET_CACHE_TTL_MS = 12_000;
const getResponseCache = new Map<string, { expiresAt: number; data: unknown }>();
const inflightGets = new Map<string, Promise<unknown>>();

export function clearApiCache(): void {
  getResponseCache.clear();
}

export class ApiError extends Error {
  public code: string;
  public status: number;
  public details?: unknown;

  constructor(message: string, status: number, code: string = "API_ERROR", details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: Error | null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });
  failedQueue = [];
};

const refreshSession = async (): Promise<void> => {
  const storedRefreshToken = typeof window !== "undefined" ? localStorage.getItem("nd_refresh_token") : null;
  const storedAccessToken = typeof window !== "undefined" ? localStorage.getItem("nd_access_token") : null;

  const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(storedAccessToken ? { Authorization: `Bearer ${storedAccessToken}` } : {}),
    },
    credentials: "include",
    body: storedRefreshToken ? JSON.stringify({ refreshToken: storedRefreshToken }) : undefined,
  });

  if (!refreshRes.ok) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("nd_access_token");
      localStorage.removeItem("nd_refresh_token");
    }
    throw new ApiError("Session expired", 401, "UNAUTHORIZED");
  }

  const data = await refreshRes.json();
  if (data?.data?.accessToken && typeof window !== "undefined") {
    localStorage.setItem("nd_access_token", data.data.accessToken);
    if (data.data.refreshToken) {
      localStorage.setItem("nd_refresh_token", data.data.refreshToken);
    }
  }
};

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${BASE_URL}${normalizedEndpoint}`;
  const cacheable =
    method === "GET" &&
    !options.skipCache &&
    !normalizedEndpoint.startsWith("/auth/") &&
    typeof window !== "undefined";

  if (method !== "GET") {
    getResponseCache.clear();
  }

  if (cacheable) {
    const cached = getResponseCache.get(normalizedEndpoint);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    const existing = inflightGets.get(normalizedEndpoint);
    if (existing) {
      return existing as Promise<T>;
    }
  }

  const hasBody = !!options.data || !!options.body;

  const headers: Record<string, string> = {};

  if (options.headers) {
    const h = options.headers;
    if (h instanceof Headers) {
      h.forEach((v, k) => { headers[k] = v; });
    } else if (Array.isArray(h)) {
      h.forEach(([k, v]) => { headers[k] = v; });
    } else {
      Object.entries(h).forEach(([k, v]) => { if (v) headers[k] = String(v); });
    }
  }

  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  if (hasBody && !headers["Content-Type"] && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  // Fallback Bearer header for browsers blocking 3rd-party cookies (Safari on iOS/macOS, Helium browser)
  if (!headers["Authorization"] && typeof window !== "undefined") {
    const storedToken = localStorage.getItem("nd_access_token");
    if (storedToken) {
      headers["Authorization"] = `Bearer ${storedToken}`;
    }
  }

  const config: RequestInit = {
    ...options,
    headers,
    credentials: "include",
    body: options.data ? JSON.stringify(options.data) : options.body,
  };

  const execute = (async (): Promise<T> => {
    try {
      const response = await fetch(url, config);

      // If 401 Unauthorized, attempt exactly one silent refresh per call chain,
      // then surface the error. Never refresh-then-retry-then-refresh again:
      // a retry that still 401s means the session is unrecoverable (revoked,
      // deactivated, or logged out) and must go to /login, not loop.
      if (
        response.status === 401 &&
        !endpoint.includes("/auth/login") &&
        !endpoint.includes("/auth/refresh") &&
        !options._refreshAttempted &&
        !options.skipRefresh
      ) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then(() => apiClient<T>(endpoint, { ...options, _refreshAttempted: true }));
        }

        isRefreshing = true;
        try {
          await refreshSession();
          processQueue(null);
          return apiClient<T>(endpoint, { ...options, _refreshAttempted: true });
        } catch (refreshErr) {
          processQueue(refreshErr as Error);
          throw refreshErr;
        } finally {
          isRefreshing = false;
        }
      }

      const text = await response.text();
      const data = text ? JSON.parse(text) : ({} as T);

      if (!response.ok) {
        throw new ApiError(
          data.error?.message || "An unexpected error occurred",
          response.status,
          data.error?.code || "API_ERROR",
          data.error?.details
        );
      }

      if (cacheable) {
        if (getResponseCache.size > 200) getResponseCache.clear();
        getResponseCache.set(normalizedEndpoint, {
          expiresAt: Date.now() + GET_CACHE_TTL_MS,
          data,
        });
      }

      return data as T;
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }
      throw new ApiError((err as Error).message || "Network error", 500, "NETWORK_ERROR");
    }
  })();

  if (cacheable) {
    inflightGets.set(normalizedEndpoint, execute);
    execute.finally(() => inflightGets.delete(normalizedEndpoint));
  }

  return execute;
}
