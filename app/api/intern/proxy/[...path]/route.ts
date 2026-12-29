import { NextRequest, NextResponse } from "next/server";
import {
  clearInternAuthCookies,
  clearInternPreviewCookies,
  getInternBackendUrl,
  INTERN_ACCESS_COOKIE,
  INTERN_PREVIEW_ACCESS_COOKIE,
  INTERN_PREVIEW_REFRESH_COOKIE,
  INTERN_REFRESH_COOKIE,
  refreshInternSession,
  setInternAuthCookies,
  setInternPreviewCookies,
} from "@/lib/intern/session";

async function handleInternProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const backendPath = `/api/v1/intern/${path.join("/")}/`;
  const targetUrl = `${getInternBackendUrl()}${backendPath}${request.nextUrl.search}`;

  const rawRequestBody =
    request.method !== "GET" && request.method !== "HEAD"
      ? await request.arrayBuffer()
      : undefined;
  const bodyPayload =
    rawRequestBody && rawRequestBody.byteLength > 0 ? rawRequestBody : undefined;

  const isSidePreview = request.headers.get("x-intern-preview") === "1";
  const accessCookieName = isSidePreview ? INTERN_PREVIEW_ACCESS_COOKIE : INTERN_ACCESS_COOKIE;
  const refreshCookieName = isSidePreview ? INTERN_PREVIEW_REFRESH_COOKIE : INTERN_REFRESH_COOKIE;

  let accessToken = request.cookies.get(accessCookieName)?.value;
  const refreshToken = request.cookies.get(refreshCookieName)?.value;
  let rotatedTokens: { access_token: string; refresh_token: string } | null = null;

  if (!accessToken && refreshToken) {
    const refreshed = await refreshInternSession(refreshToken).catch(() => null);
    if (refreshed?.access_token && refreshed?.refresh_token) {
      accessToken = refreshed.access_token;
      rotatedTokens = refreshed;
    }
  }

  const buildHeaders = (token?: string): Record<string, string> => {
    const headers: Record<string, string> = {
      Accept: "*/*",
    };
    const contentType = request.headers.get("content-type");
    if (contentType) headers["Content-Type"] = contentType;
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
    const refreshed = await refreshInternSession(refreshToken).catch(() => null);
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

  const contentType = backendRes.headers.get("content-type") || "application/json";
  const responseBody = await backendRes.arrayBuffer();
  const response = new NextResponse(responseBody, {
    status: backendRes.status,
    headers: {
      "Content-Type": contentType,
      ...(backendRes.headers.get("cache-control")
        ? { "Cache-Control": backendRes.headers.get("cache-control") as string }
        : {}),
    },
  });

  if (rotatedTokens) {
    if (isSidePreview) {
      setInternPreviewCookies(response, request, rotatedTokens.access_token, rotatedTokens.refresh_token);
    } else {
      setInternAuthCookies(response, request, rotatedTokens.access_token, rotatedTokens.refresh_token);
    }
  } else if (backendRes.status === 401) {
    if (isSidePreview) {
      clearInternPreviewCookies(response, request);
    } else {
      clearInternAuthCookies(response, request);
    }
  }

  return response;
}

export const GET = handleInternProxy;
export const POST = handleInternProxy;
export const PUT = handleInternProxy;
export const PATCH = handleInternProxy;
export const DELETE = handleInternProxy;
