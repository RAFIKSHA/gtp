import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getAppOrigin,
  getCodexPetraAuthorizeUrl,
  getOidcClientId,
  isSecureRequest,
  OIDC_TX_COOKIE,
  sanitizeReturnTo,
  signOidcTransaction,
} from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const nextPath = sanitizeReturnTo(request.nextUrl.searchParams.get("next"));
  const state = crypto.randomBytes(24).toString("base64url");
  const nonce = crypto.randomBytes(24).toString("base64url");
  const codeVerifier = crypto.randomBytes(48).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier, "ascii")
    .digest("base64url");

  const redirectUri = `${getAppOrigin(request)}/api/auth/callback`;
  const authorizeUrl = new URL(getCodexPetraAuthorizeUrl());
  authorizeUrl.searchParams.set("client_id", getOidcClientId());
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("scope", "openid profile email");
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("nonce", nonce);
  authorizeUrl.searchParams.set("code_challenge", codeChallenge);
  authorizeUrl.searchParams.set("code_challenge_method", "S256");

  const signedTx = signOidcTransaction({
    state,
    nonce,
    code_verifier: codeVerifier,
    next: nextPath,
    exp: Date.now() + 5 * 60 * 1000,
  });

  const response = NextResponse.redirect(authorizeUrl.toString());
  response.cookies.set(OIDC_TX_COOKIE, signedTx, {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: "lax",
    path: "/",
    maxAge: 300,
  });
  return response;
}
