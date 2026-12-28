import type { NextRequest, NextResponse } from "next/server";

export const INTERN_ACCESS_COOKIE = "intern_access_token";
export const INTERN_REFRESH_COOKIE = "intern_refresh_token";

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

export function setInternAuthCookies(
  response: NextResponse,
  request: NextRequest,
  accessToken: string,
  refreshToken: string
): void {
  const secure = isSecureInternRequest(request);
  response.cookies.set(INTERN_ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 30,
  });
  response.cookies.set(INTERN_REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearInternAuthCookies(
  response: NextResponse,
  request: NextRequest
): void {
  const secure = isSecureInternRequest(request);
  for (const name of [INTERN_ACCESS_COOKIE, INTERN_REFRESH_COOKIE]) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }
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
