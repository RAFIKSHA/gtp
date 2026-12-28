import type { InternUser } from "@/types/internship";

export async function internApiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`/api/intern/proxy${normalized}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      (data && (data.error || data.detail)) ||
      (data && typeof data === "object" ? JSON.stringify(data) : null) ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export async function getInternSession(): Promise<{
  authenticated: boolean;
  user: InternUser | null;
}> {
  const res = await fetch("/api/intern/auth/session", { cache: "no-store" });
  if (!res.ok) return { authenticated: false, user: null };
  return res.json();
}

export async function loginIntern(identifier: string, password: string): Promise<{
  user: InternUser;
  redirect_to: string;
}> {
  const res = await fetch("/api/intern/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({ error: "Login failed." }));
  if (!res.ok) {
    throw new Error(data.error || "Invalid credentials.");
  }
  return data;
}

export async function logoutIntern(): Promise<void> {
  await fetch("/api/intern/auth/logout", {
    method: "POST",
    cache: "no-store",
  }).catch(() => {});
}
