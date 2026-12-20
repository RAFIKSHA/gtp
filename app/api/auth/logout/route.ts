import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  clearAuthCookies,
  getAppOrigin,
  getCodexPetraLogoutUrl,
  getGateBackendUrl,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/auth/session";

async function revokeOnBackend(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  await fetch(`${getGateBackendUrl()}/api/v1/auth/logout/`, {
    method: "POST",
    headers,
    body: JSON.stringify({ refresh_token: refreshToken || "" }),
    cache: "no-store",
  }).catch(() => {});
}

function buildCentralLogoutRedirect(request: NextRequest): string {
  const postLogoutUri = `${getAppOrigin(request)}/`;
  const url = new URL(getCodexPetraLogoutUrl());
  url.searchParams.set("post_logout_redirect_uri", postLogoutUri);
  return url.toString();
}

export async function POST(request: NextRequest) {
  await revokeOnBackend(request);
  const response = NextResponse.json({
    logged_out: true,
    logout_url: buildCentralLogoutRedirect(request),
  });
  clearAuthCookies(response, request);
  return response;
}

export async function GET(request: NextRequest) {
  await revokeOnBackend(request);
  const response = NextResponse.redirect(buildCentralLogoutRedirect(request));
  clearAuthCookies(response, request);
  return response;
}
