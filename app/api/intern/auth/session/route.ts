import { NextRequest, NextResponse } from "next/server";
import {
  clearInternAuthCookies,
  getInternBackendUrl,
  INTERN_ACCESS_COOKIE,
  INTERN_REFRESH_COOKIE,
  refreshInternSession,
  setInternAuthCookies,
} from "@/lib/intern/session";

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get(INTERN_ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(INTERN_REFRESH_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }

  if (accessToken) {
    const meRes = await fetch(`${getInternBackendUrl()}/api/v1/intern/auth/me/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }).catch(() => null);

    if (meRes && meRes.ok) {
      const user = await meRes.json();
      return NextResponse.json({ authenticated: true, user }, { status: 200 });
    }
  }

  if (refreshToken) {
    const refreshed = await refreshInternSession(refreshToken).catch(() => null);
    if (refreshed?.access_token && refreshed?.refresh_token) {
      const response = NextResponse.json(
        { authenticated: true, user: refreshed.user },
        { status: 200 }
      );
      setInternAuthCookies(response, request, refreshed.access_token, refreshed.refresh_token);
      return response;
    }
  }

  const response = NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  clearInternAuthCookies(response, request);
  return response;
}
