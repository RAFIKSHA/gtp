import { NextRequest, NextResponse } from "next/server";
import {
  clearAdminReturnCookies,
  clearInternPreviewCookies,
  INTERN_ADMIN_RETURN_ACCESS_COOKIE,
  INTERN_ADMIN_RETURN_REFRESH_COOKIE,
  refreshInternSession,
  setInternAuthCookies,
} from "@/lib/intern/session";

export async function POST(request: NextRequest) {
  const returnAccess = request.cookies.get(INTERN_ADMIN_RETURN_ACCESS_COOKIE)?.value;
  const returnRefresh = request.cookies.get(INTERN_ADMIN_RETURN_REFRESH_COOKIE)?.value;

  if (!returnRefresh && !returnAccess) {
    return NextResponse.json({ error: "No admin return session found." }, { status: 400 });
  }

  let nextAccess = returnAccess || "";
  let nextRefresh = returnRefresh || "";

  if (returnRefresh) {
    const refreshed = await refreshInternSession(returnRefresh).catch(() => null);
    if (refreshed?.access_token && refreshed?.refresh_token) {
      nextAccess = refreshed.access_token;
      nextRefresh = refreshed.refresh_token;
    }
  }

  const response = NextResponse.json(
    { ok: true, redirect_to: "/intern/admin/dashboard" },
    { status: 200 }
  );
  if (nextAccess && nextRefresh) {
    setInternAuthCookies(response, request, nextAccess, nextRefresh);
  }
  clearAdminReturnCookies(response, request);
  clearInternPreviewCookies(response, request);
  return response;
}

