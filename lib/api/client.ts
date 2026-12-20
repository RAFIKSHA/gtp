/**
 * Universal API Client for Next.js to communicate with Django REST API.
 * In the browser, requests to /api/... are routed through /api/proxy/... so
 * HttpOnly session cookies are forwarded securely as Bearer tokens server-side.
 */

const isServer = typeof window === "undefined";
const SERVER_API_BASE =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean>;
  skipAuthRedirect?: boolean;
}

function buildTargetUrl(endpoint: string): string {
  const normalized = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  if (isServer) {
    return `${SERVER_API_BASE}${normalized}`;
  }
  if (normalized.startsWith("/api/")) {
    return `/api/proxy${normalized.slice(4)}`;
  }
  return `/api/proxy${normalized}`;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers, skipAuthRedirect, ...restOptions } = options;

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

  const response = await fetch(url, {
    ...restOptions,
    headers: {
      ...defaultHeaders,
      ...headers,
    },
    credentials: "include",
  });

  if (response.status === 401 && !isServer && !skipAuthRedirect) {
    const currentPath = window.location.pathname;
    if (currentPath !== "/" && !currentPath.startsWith("/link-account")) {
      window.location.href = `/api/auth/login?next=${encodeURIComponent(currentPath)}`;
    }
    throw new Error("Authentication required");
  }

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
