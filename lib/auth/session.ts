import crypto from "crypto";
import type { NextRequest, NextResponse } from "next/server";

export const OIDC_TX_COOKIE = "gate_oidc_tx";
export const ACCESS_TOKEN_COOKIE = "gate_access_token";
export const REFRESH_TOKEN_COOKIE = "gate_refresh_token";

export interface OidcTransaction {
  state: string;
  nonce: string;
  code_verifier: string;
  next: string;
  exp: number;
}

export function getGateBackendUrl(): string {
  return (
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "");
}

export function getAppOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_GATE_APP_URL;
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedProto && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`.replace(/\/+$/, "");
  }
  return request.nextUrl.origin.replace(/\/+$/, "");
}

export function getCodexPetraAuthorizeUrl(): string {
  return (
    process.env.CODEXPETRA_AUTHORIZE_URL ||
    "http://localhost:5173/oauth/authorize"
  ).replace(/\/+$/, "");
}

export function getCodexPetraLogoutUrl(): string {
  return (
    process.env.CODEXPETRA_LOGOUT_URL ||
    "http://localhost:5173/oauth/logout"
  ).replace(/\/+$/, "");
}

export function getOidcClientId(): string {
  return process.env.CODEXPETRA_OIDC_CLIENT_ID || "gate-portal";
}

function getCookieSecret(): string {
  return (
    process.env.GATE_COOKIE_SECRET ||
    "dev-gate-cookie-secret-change-in-production"
  );
}

export function isSecureRequest(request: NextRequest): boolean {
  const proto =
    request.headers.get("x-forwarded-proto") ||
    request.nextUrl.protocol.replace(":", "");
  const configuredAppUrl = process.env.NEXT_PUBLIC_GATE_APP_URL || "";
  return proto === "https" || configuredAppUrl.startsWith("https://");
}

export function sanitizeReturnTo(raw: string | null | undefined): string {
  if (!raw) return "/dashboard";
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("://") && !raw.includes("\\")) {
    return raw;
  }
  return "/dashboard";
}

export function signOidcTransaction(tx: OidcTransaction): string {
  const payload = Buffer.from(JSON.stringify(tx), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getCookieSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyOidcTransaction(cookieValue: string | undefined): OidcTransaction | null {
  if (!cookieValue || !cookieValue.includes(".")) return null;
  const [payload, sig] = cookieValue.split(".", 2);
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getCookieSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as OidcTransaction;
    if (!parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setAuthCookies(
  response: NextResponse,
  request: NextRequest,
  accessToken: string,
  refreshToken: string
): void {
  const secure = isSecureRequest(request);
  response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookies(response: NextResponse, request: NextRequest): void {
  const secure = isSecureRequest(request);
  response.cookies.set(ACCESS_TOKEN_COOKIE, "", {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE, "", {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function refreshGateSession(
  refreshToken: string
): Promise<{ access_token: string; refresh_token: string; user: unknown } | null> {
  const res = await fetch(`${getGateBackendUrl()}/api/v1/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}
