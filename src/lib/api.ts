import { authClient } from "@/lib/auth-client";
import { clientEnv } from "@/lib/env";

let cachedJwt: string | null = null;
let cachedJwtFetchedAt = 0;
const JWT_CACHE_TTL_MS = 10 * 60 * 1000;

export function setCachedJwt(token: string) {
  cachedJwt = token;
  cachedJwtFetchedAt = Date.now();
}

export function clearCachedJwt() {
  cachedJwt = null;
  cachedJwtFetchedAt = 0;
}

export async function getAuthJwtToken(forceRefresh = false): Promise<string | null> {
  if (typeof window === "undefined") {
    return null;
  }

  const isFresh = cachedJwt && Date.now() - cachedJwtFetchedAt < JWT_CACHE_TTL_MS;
  if (!forceRefresh && isFresh) {
    return cachedJwt;
  }

  try {
    const { data, error } = await authClient.token();
    if (error || !data?.token) {
      clearCachedJwt();
      return null;
    }
    cachedJwt = data.token;
    cachedJwtFetchedAt = Date.now();
    return cachedJwt;
  } catch {
    clearCachedJwt();
    return null;
  }
}

export class ApiClientError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

interface ApiFetchOptions extends RequestInit {
  authRequired?: boolean;
  optionalAuth?: boolean;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { authRequired = false, optionalAuth = false, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has("Content-Type") && !(rest.body instanceof FormData)) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (authRequired || optionalAuth) {
    const token = await getAuthJwtToken(false);
    if (token) {
      requestHeaders.set("Authorization", `Bearer ${token}`);
    } else if (authRequired) {
      throw new ApiClientError(401, "Your session has expired. Please sign in again.");
    }
  }

  const url = `${clientEnv.apiUrl}${path.startsWith("/") ? path : `/${path}`}`;
  let response = await fetch(url, {
    ...rest,
    headers: requestHeaders,
    credentials: "include",
  });

  // Retry once with a fresh JWT if the cached token expired mid-session
  if (response.status === 401 && (authRequired || optionalAuth)) {
    const freshToken = await getAuthJwtToken(true);
    if (freshToken) {
      requestHeaders.set("Authorization", `Bearer ${freshToken}`);
      response = await fetch(url, {
        ...rest,
        headers: requestHeaders,
        credentials: "include",
      });
    }
  }

  const json = (await response.json().catch(() => ({}))) as {
    success?: boolean;
    message?: string;
    data?: T;
    errors?: unknown;
  };

  if (!response.ok || json.success === false) {
    throw new ApiClientError(
      response.status,
      json.message || "Something went wrong while communicating with the server.",
      json.errors,
    );
  }

  return json.data as T;
}
