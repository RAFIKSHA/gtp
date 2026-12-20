import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  clearAuthCookies,
  getGateBackendUrl,
  REFRESH_TOKEN_COOKIE,
  refreshGateSession,
  setAuthCookies,
} from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }

  if (accessToken) {
    const meRes = await fetch(`${getGateBackendUrl()}/api/v1/auth/me/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }).catch(() => null);

    if (meRes && meRes.ok) {
      const user = await meRes.json();
      return NextResponse.json({ authenticated: true, user }, { status: 200 });
    }
  }

  if (refreshToken) {
    const refreshed = await refreshGateSession(refreshToken).catch(() => null);
    if (refreshed && refreshed.access_token && refreshed.refresh_token) {
      const response = NextResponse.json(
        { authenticated: true, user: refreshed.user },
        { status: 200 }
      );
      setAuthCookies(response, request, refreshed.access_token, refreshed.refresh_token);
      return response;
    }
  }

  const response = NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  clearAuthCookies(response, request);
  return response;
}
