import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  getGateBackendUrl,
  setAuthCookies,
} from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const action = body.action as string;
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;

  const endpoint =
    action === "send-otp"
      ? "/api/v1/auth/link/send-otp/"
      : action === "confirm"
      ? "/api/v1/auth/link/confirm/"
      : null;

  if (!endpoint) {
    return NextResponse.json({ error: "Invalid link action." }, { status: 400 });
  }

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const backendRes = await fetch(`${getGateBackendUrl()}${endpoint}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data = await backendRes.json().catch(() => ({}));
  const response = NextResponse.json(data, { status: backendRes.status });

  if (backendRes.ok && action === "confirm" && data.access_token && data.refresh_token) {
    setAuthCookies(response, request, data.access_token, data.refresh_token);
  }

  return response;
}
