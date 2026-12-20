import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getAppOrigin,
  getGateBackendUrl,
  isSecureRequest,
  OIDC_TX_COOKIE,
  sanitizeReturnTo,
  setAuthCookies,
  verifyOidcTransaction,
} from "@/lib/auth/session";

function clearTxCookie(response: NextResponse, request: NextRequest) {
  response.cookies.set(OIDC_TX_COOKIE, "", {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function GET(request: NextRequest) {
  const appOrigin = getAppOrigin(request);
  const code = request.nextUrl.searchParams.get("code") || "";
  const state = request.nextUrl.searchParams.get("state") || "";
  const errorParam = request.nextUrl.searchParams.get("error") || "";

  if (errorParam) {
    const errRes = NextResponse.redirect(
      `${appOrigin}/?auth_error=${encodeURIComponent(errorParam)}`
    );
    clearTxCookie(errRes, request);
    return errRes;
  }

  const tx = verifyOidcTransaction(request.cookies.get(OIDC_TX_COOKIE)?.value);
  if (!tx || !code || !state) {
    const failRes = NextResponse.redirect(`${appOrigin}/?auth_error=invalid_state`);
    clearTxCookie(failRes, request);
    return failRes;
  }

  const stateBuf = Buffer.from(state, "utf8");
  const expectedBuf = Buffer.from(tx.state, "utf8");
  if (stateBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(stateBuf, expectedBuf)) {
    const failRes = NextResponse.redirect(`${appOrigin}/?auth_error=state_mismatch`);
    clearTxCookie(failRes, request);
    return failRes;
  }

  const redirectUri = `${appOrigin}/api/auth/callback`;
  const exchangeRes = await fetch(`${getGateBackendUrl()}/api/v1/auth/oidc/exchange/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code,
      code_verifier: tx.code_verifier,
      nonce: tx.nonce,
      redirect_uri: redirectUri,
    }),
    cache: "no-store",
  });

  const data = await exchangeRes.json().catch(() => ({}));

  if (data.status === "unverified_central_email") {
    const res = NextResponse.redirect(
      `${appOrigin}/link-account?error=unverified_email`
    );
    clearTxCookie(res, request);
    return res;
  }

  if (data.status === "link_required" && data.challenge_id) {
    const res = NextResponse.redirect(
      `${appOrigin}/link-account?challenge=${encodeURIComponent(data.challenge_id)}`
    );
    clearTxCookie(res, request);
    return res;
  }

  if (!exchangeRes.ok || data.status !== "authenticated" || !data.access_token || !data.refresh_token) {
    const msg = data.error || "oidc_exchange_failed";
    const res = NextResponse.redirect(
      `${appOrigin}/?auth_error=${encodeURIComponent(msg)}`
    );
    clearTxCookie(res, request);
    return res;
  }

  const destination =
    data.next_step === "checkin"
      ? `${appOrigin}/checkin`
      : `${appOrigin}${sanitizeReturnTo(tx.next)}`;

  const response = NextResponse.redirect(destination);
  clearTxCookie(response, request);
  setAuthCookies(response, request, data.access_token, data.refresh_token);
  return response;
}
