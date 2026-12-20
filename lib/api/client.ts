/**
 * Universal API Client for Next.js to communicate with Django REST API.
 * Routes browser /api/... calls through /api/proxy/... and attaches an anonymous
 * guest identifier (X-Gate-Guest-Id) so student progress persists without login.
 */

const isServer = typeof window === "undefined";
const SERVER_API_BASE =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

const GUEST_ID_KEY = "codexpetra-gate-guest-id";

function getGuestId(): string | null {
  if (isServer) return null;
  try {
    let existing = localStorage.getItem(GUEST_ID_KEY);
    if (!existing) {
      existing =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID().replace(/-/g, "").slice(0, 16)
          : Math.random().toString(36).slice(2, 14);
      localStorage.setItem(GUEST_ID_KEY, existing);
    }
    return existing;
  } catch {
    return null;
  }
}

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean>;
  skipAuthRedirect?: boolean;
}

function buildTargetUrl(endpoint: string): string {
  const normalized = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  if (isServer) {
    return `${SERVER_API_BASE}${normalized}`;
  }
  const cleanPath = normalized.replace(/\/+$/, "");
  if (cleanPath.startsWith("/api/")) {
    return `/api/proxy${cleanPath.slice(4)}`;
  }
  return `/api/proxy${cleanPath}`;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers, ...restOptions } = options;

  let url = buildTargetUrl(endpoint);

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const guestId = getGuestId();
  if (guestId) {
    defaultHeaders["X-Gate-Guest-Id"] = guestId;
  }

  const response = await fetch(url, {
    ...restOptions,
    headers: {
      ...defaultHeaders,
      ...headers,
    },
    credentials: "include",
  });

  if (!response.ok) {
    let errorMessage = `API Error: ${response.status} ${response.statusText}`;
    try {
      const errorJson = await response.json();
      if (errorJson && typeof errorJson === "object") {
        errorMessage = errorJson.detail || errorJson.error || JSON.stringify(errorJson);
      }
    } catch {
      // Body was not JSON
    }
    throw new Error(errorMessage);
  }

  return response.json() as Promise<T>;
}
