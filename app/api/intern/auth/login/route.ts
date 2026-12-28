import { NextRequest, NextResponse } from "next/server";
import { getInternBackendUrl, setInternAuthCookies } from "@/lib/intern/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const res = await fetch(`${getInternBackendUrl()}/api/v1/intern/auth/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: body?.identifier || "",
        password: body?.password || "",
      }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({ error: "Invalid server response" }));
    if (!res.ok) {
      return NextResponse.json(data, { status: res.status });
    }

    const response = NextResponse.json(
      {
        user: data.user,
        redirect_to: data.redirect_to,
      },
      { status: 200 }
    );
    setInternAuthCookies(response, request, data.access_token, data.refresh_token);
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to reach backend authentication service." },
      { status: 502 }
    );
  }
}
