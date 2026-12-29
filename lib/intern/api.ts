import type { InternUser } from "@/types/internship";

export function isSidePreviewWindow(): boolean {
  return typeof window !== "undefined" && window.name === "codexpetra_intern_preview";
}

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

  if (isSidePreviewWindow()) {
    headers["x-intern-preview"] = "1";
  }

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
  can_return_admin?: boolean;
}> {
  const query = isSidePreviewWindow() ? "?preview=1" : "";
  const res = await fetch(`/api/intern/auth/session${query}`, { cache: "no-store" });
  if (!res.ok) return { authenticated: false, user: null };
  return res.json();
}

export async function startInternPreview(
  internId?: string | null,
  mode: "side" | "switch" = "side"
): Promise<{ user: InternUser; mode: "side" | "switch"; redirect_to: string }> {
  const res = await fetch("/api/intern/auth/preview-intern", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ intern_id: internId || "", mode }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({ error: "Preview failed." }));
  if (!res.ok) {
    throw new Error(data.error || data.detail || "Unable to open intern preview.");
  }
  return data;
}

export async function exitInternPreview(): Promise<{ ok: boolean; redirect_to: string }> {
  const res = await fetch("/api/intern/auth/exit-preview", {
    method: "POST",
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({ error: "Failed to return to admin." }));
  if (!res.ok) {
    throw new Error(data.error || "Unable to return to admin console.");
  }
  return data;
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
