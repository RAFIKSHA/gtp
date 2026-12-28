import { NextRequest, NextResponse } from "next/server";
import {
  clearInternAuthCookies,
  getInternBackendUrl,
  INTERN_ACCESS_COOKIE,
  INTERN_REFRESH_COOKIE,
} from "@/lib/intern/session";

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get(INTERN_ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(INTERN_REFRESH_COOKIE)?.value;

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  await fetch(`${getInternBackendUrl()}/api/v1/intern/auth/logout/`, {
    method: "POST",
    headers,
    body: JSON.stringify({ refresh_token: refreshToken || "" }),
    cache: "no-store",
  }).catch(() => {});

  const response = NextResponse.json({ logged_out: true }, { status: 200 });
  clearInternAuthCookies(response, request);
  return response;
}
