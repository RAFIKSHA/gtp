import { NextRequest, NextResponse } from "next/server";
import {
  getInternBackendUrl,
  INTERN_ACCESS_COOKIE,
  INTERN_ADMIN_RETURN_REFRESH_COOKIE,
  INTERN_REFRESH_COOKIE,
  refreshInternSession,
  setAdminReturnCookies,
  setInternAuthCookies,
  setInternPreviewCookies,
} from "@/lib/intern/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const mode = body?.mode === "switch" ? "switch" : "side";
    const internId = typeof body?.intern_id === "string" ? body.intern_id : "";

    let adminAccess = request.cookies.get(INTERN_ACCESS_COOKIE)?.value;
    const adminRefresh = request.cookies.get(INTERN_REFRESH_COOKIE)?.value;

    if (!adminAccess && adminRefresh) {
      const refreshed = await refreshInternSession(adminRefresh).catch(() => null);
      if (refreshed?.access_token) {
        adminAccess = refreshed.access_token;
      }
    }

    if (!adminAccess) {
      return NextResponse.json({ error: "Admin session missing." }, { status: 401 });
    }

    let backendRes = await fetch(
      `${getInternBackendUrl()}/api/v1/intern/admin/impersonate-intern/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminAccess}`,
        },
        body: JSON.stringify({ intern_id: internId }),
        cache: "no-store",
      }
    );

    if (backendRes.status === 401 && adminRefresh) {
      const refreshed = await refreshInternSession(adminRefresh).catch(() => null);
      if (refreshed?.access_token) {
        adminAccess = refreshed.access_token;
        backendRes = await fetch(
          `${getInternBackendUrl()}/api/v1/intern/admin/impersonate-intern/`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${adminAccess}`,
            },
            body: JSON.stringify({ intern_id: internId }),
            cache: "no-store",
          }
        );
      }
    }

    const data = await backendRes.json().catch(() => ({ error: "Invalid server response" }));
    if (!backendRes.ok) {
      return NextResponse.json(data, { status: backendRes.status });
    }

    const response = NextResponse.json(
      { user: data.user, mode, redirect_to: data.redirect_to || "/intern/dashboard" },
      { status: 200 }
    );

    if (mode === "switch") {
      // Back up admin cookies so "Return to Admin" restores cleanly without logging out
      if (!request.cookies.get(INTERN_ADMIN_RETURN_REFRESH_COOKIE)?.value && adminAccess && adminRefresh) {
        setAdminReturnCookies(response, request, adminAccess, adminRefresh);
      }
      setInternAuthCookies(response, request, data.access_token, data.refresh_token);
    } else {
      // Isolated cookie for side-by-side preview iframe; preserves Admin's active session
      setInternPreviewCookies(response, request, data.access_token, data.refresh_token);
    }

    return response;
  } catch {
    return NextResponse.json({ error: "Unable to start intern preview." }, { status: 502 });
  }
}

