import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  clearAuthCookies,
  getGateBackendUrl,
  REFRESH_TOKEN_COOKIE,
  refreshGateSession,
  setAuthCookies,
} from "@/lib/auth/session";

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const backendPath = `/api/${path.join("/")}/`;
  const targetUrl = `${getGateBackendUrl()}${backendPath}${request.nextUrl.search}`;

  const rawRequestBody =
    request.method !== "GET" && request.method !== "HEAD"
      ? await request.arrayBuffer()
      : undefined;
  const bodyPayload =
    rawRequestBody && rawRequestBody.byteLength > 0 ? rawRequestBody : undefined;

  let accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  let rotatedTokens: { access_token: string; refresh_token: string } | null = null;

  if (!accessToken && refreshToken) {
    const refreshed = await refreshGateSession(refreshToken).catch(() => null);
    if (refreshed?.access_token && refreshed?.refresh_token) {
      accessToken = refreshed.access_token;
      rotatedTokens = refreshed;
    }
  }

  const buildHeaders = (token?: string): Record<string, string> => {
    const headers: Record<string, string> = {
      Accept: "application/json",
    };
    const contentType = request.headers.get("content-type");
    if (contentType) headers["Content-Type"] = contentType;
    const guestId = request.headers.get("x-gate-guest-id");
    if (guestId) headers["X-Gate-Guest-Id"] = guestId;
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  let backendRes = await fetch(targetUrl, {
    method: request.method,
    headers: buildHeaders(accessToken),
    body: bodyPayload,
    cache: "no-store",
  });

  if (backendRes.status === 401 && refreshToken && !rotatedTokens) {
    const refreshed = await refreshGateSession(refreshToken).catch(() => null);
    if (refreshed?.access_token && refreshed?.refresh_token) {
      rotatedTokens = refreshed;
      backendRes = await fetch(targetUrl, {
        method: request.method,
        headers: buildHeaders(refreshed.access_token),
        body: bodyPayload,
        cache: "no-store",
      });
    }
  }

  const rawBody = await backendRes.text();
  const response = new NextResponse(rawBody, {
    status: backendRes.status,
    headers: {
      "Content-Type": backendRes.headers.get("content-type") || "application/json",
    },
  });

  if (rotatedTokens) {
    setAuthCookies(response, request, rotatedTokens.access_token, rotatedTokens.refresh_token);
  } else if (backendRes.status === 401) {
    clearAuthCookies(response, request);
  }

  return response;
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
