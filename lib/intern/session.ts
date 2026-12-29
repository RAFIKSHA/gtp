import type { NextRequest, NextResponse } from "next/server";

export const INTERN_ACCESS_COOKIE = "intern_access_token";
export const INTERN_REFRESH_COOKIE = "intern_refresh_token";
export const INTERN_PREVIEW_ACCESS_COOKIE = "intern_preview_access_token";
export const INTERN_PREVIEW_REFRESH_COOKIE = "intern_preview_refresh_token";
export const INTERN_ADMIN_RETURN_ACCESS_COOKIE = "intern_admin_return_access";
export const INTERN_ADMIN_RETURN_REFRESH_COOKIE = "intern_admin_return_refresh";

export function getInternBackendUrl(): string {
  return (
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "");
}

export function isSecureInternRequest(request: NextRequest): boolean {
  const proto =
    request.headers.get("x-forwarded-proto") ||
    request.nextUrl.protocol.replace(":", "");
  const configuredAppUrl = process.env.NEXT_PUBLIC_GATE_APP_URL || "";
  return proto === "https" || configuredAppUrl.startsWith("https://");
}

function setTokenPair(
  response: NextResponse,
  request: NextRequest,
  accessCookie: string,
  refreshCookie: string,
  accessToken: string,
  refreshToken: string
): void {
  const secure = isSecureInternRequest(request);
  response.cookies.set(accessCookie, accessToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 30,
  });
  response.cookies.set(refreshCookie, refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

function clearCookieNames(
  response: NextResponse,
  request: NextRequest,
  names: string[]
): void {
  const secure = isSecureInternRequest(request);
  for (const name of names) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }
}

export function setInternAuthCookies(
  response: NextResponse,
  request: NextRequest,
  accessToken: string,
  refreshToken: string
): void {
  setTokenPair(
    response,
    request,
    INTERN_ACCESS_COOKIE,
    INTERN_REFRESH_COOKIE,
    accessToken,
    refreshToken
  );
}

export function clearInternAuthCookies(
  response: NextResponse,
  request: NextRequest
): void {
  clearCookieNames(response, request, [
    INTERN_ACCESS_COOKIE,
    INTERN_REFRESH_COOKIE,
    INTERN_ADMIN_RETURN_ACCESS_COOKIE,
    INTERN_ADMIN_RETURN_REFRESH_COOKIE,
  ]);
}

export function setInternPreviewCookies(
  response: NextResponse,
  request: NextRequest,
  accessToken: string,
  refreshToken: string
): void {
  setTokenPair(
    response,
    request,
    INTERN_PREVIEW_ACCESS_COOKIE,
    INTERN_PREVIEW_REFRESH_COOKIE,
    accessToken,
    refreshToken
  );
}

export function clearInternPreviewCookies(
  response: NextResponse,
  request: NextRequest
): void {
  clearCookieNames(response, request, [
    INTERN_PREVIEW_ACCESS_COOKIE,
    INTERN_PREVIEW_REFRESH_COOKIE,
  ]);
}

export function setAdminReturnCookies(
  response: NextResponse,
  request: NextRequest,
  accessToken: string,
  refreshToken: string
): void {
  setTokenPair(
    response,
    request,
    INTERN_ADMIN_RETURN_ACCESS_COOKIE,
    INTERN_ADMIN_RETURN_REFRESH_COOKIE,
    accessToken,
    refreshToken
  );
}

export function clearAdminReturnCookies(
  response: NextResponse,
  request: NextRequest
): void {
  clearCookieNames(response, request, [
    INTERN_ADMIN_RETURN_ACCESS_COOKIE,
    INTERN_ADMIN_RETURN_REFRESH_COOKIE,
  ]);
}

export async function refreshInternSession(refreshToken: string) {
  const res = await fetch(`${getInternBackendUrl()}/api/v1/intern/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json() as Promise<{
    access_token: string;
    refresh_token: string;
    user: unknown;
  }>;
}
