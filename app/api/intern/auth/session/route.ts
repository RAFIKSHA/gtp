import { NextRequest, NextResponse } from "next/server";
import {
  clearInternAuthCookies,
  clearInternPreviewCookies,
  getInternBackendUrl,
  INTERN_ACCESS_COOKIE,
  INTERN_ADMIN_RETURN_REFRESH_COOKIE,
  INTERN_PREVIEW_ACCESS_COOKIE,
  INTERN_PREVIEW_REFRESH_COOKIE,
  INTERN_REFRESH_COOKIE,
  refreshInternSession,
  setInternAuthCookies,
  setInternPreviewCookies,
} from "@/lib/intern/session";

export async function GET(request: NextRequest) {
  const isSidePreview = request.nextUrl.searchParams.get("preview") === "1";
  const accessCookie = isSidePreview ? INTERN_PREVIEW_ACCESS_COOKIE : INTERN_ACCESS_COOKIE;
  const refreshCookie = isSidePreview ? INTERN_PREVIEW_REFRESH_COOKIE : INTERN_REFRESH_COOKIE;
  const canReturnAdmin = Boolean(
    request.cookies.get(INTERN_ADMIN_RETURN_REFRESH_COOKIE)?.value
  );

  const accessToken = request.cookies.get(accessCookie)?.value;
  const refreshToken = request.cookies.get(refreshCookie)?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json(
      { authenticated: false, user: null, can_return_admin: canReturnAdmin },
      { status: 200 }
    );
  }

  if (accessToken) {
    const meRes = await fetch(`${getInternBackendUrl()}/api/v1/intern/auth/me/`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }).catch(() => null);

    if (meRes && meRes.ok) {
      const user = await meRes.json();
      return NextResponse.json(
        { authenticated: true, user, can_return_admin: canReturnAdmin },
        { status: 200 }
      );
    }
  }

  if (refreshToken) {
    const refreshed = await refreshInternSession(refreshToken).catch(() => null);
    if (refreshed?.access_token && refreshed?.refresh_token) {
      const response = NextResponse.json(
        { authenticated: true, user: refreshed.user, can_return_admin: canReturnAdmin },
        { status: 200 }
      );
      if (isSidePreview) {
        setInternPreviewCookies(response, request, refreshed.access_token, refreshed.refresh_token);
      } else {
        setInternAuthCookies(response, request, refreshed.access_token, refreshed.refresh_token);
      }
      return response;
    }
  }

  const response = NextResponse.json(
    { authenticated: false, user: null, can_return_admin: canReturnAdmin },
    { status: 200 }
  );
  if (isSidePreview) {
    clearInternPreviewCookies(response, request);
  } else {
    clearInternAuthCookies(response, request);
  }
  return response;
}
