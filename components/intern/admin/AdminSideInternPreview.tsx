"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Eye, Loader2, RefreshCw, X } from "lucide-react";
import { startInternPreview } from "@/lib/intern/api";
import type { InternUser } from "@/types/internship";

const PREVIEW_ROUTES = [
  { label: "Dashboard", path: "/intern/dashboard" },
  { label: "Today", path: "/intern/today" },
  { label: "Learning", path: "/intern/learning" },
  { label: "Problems", path: "/intern/problems" },
  { label: "Projects", path: "/intern/tasks" },
  { label: "Submit", path: "/intern/submissions" },
  { label: "Practice", path: "/intern/practice" },
];

interface AdminSideInternPreviewProps {
  students: Array<{ id: string; full_name: string; username: string }>;
  initialInternId?: string | null;
  onInternCreated?: () => void;
  onClose: () => void;
}

export function AdminSideInternPreview({
  students,
  initialInternId,
  onInternCreated,
  onClose,
}: AdminSideInternPreviewProps) {
  const router = useRouter();
  const [selectedInternId, setSelectedInternId] = useState<string>(initialInternId || "");
  const [previewUser, setPreviewUser] = useState<InternUser | null>(null);
  const [routePath, setRoutePath] = useState<string>("/intern/dashboard");
  const [nonce, setNonce] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [switchingFull, setSwitchingFull] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialInternId !== undefined && initialInternId !== null) {
      setSelectedInternId(initialInternId);
    }
  }, [initialInternId]);

  const initSidePreview = useCallback(
    async (internId: string) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await startInternPreview(internId, "side");
        setPreviewUser(res.user);
        setNonce((n) => n + 1);
        // If Admin's own sandbox intern was auto-created, refresh parent student list
        if (!internId && onInternCreated) {
          onInternCreated();
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Failed to initialize intern preview.");
      } finally {
        setLoading(false);
      }
    },
    [onInternCreated]
  );

  useEffect(() => {
    initSidePreview(selectedInternId);
  }, [selectedInternId, initSidePreview]);

  const handleFullSwitch = async () => {
    setSwitchingFull(true);
    try {
      const targetId = selectedInternId || previewUser?.id || "";
      const res = await startInternPreview(targetId, "switch");
      router.push(res.redirect_to || "/intern/dashboard");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not switch into intern mode.");
      setSwitchingFull(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-300 shadow-lg overflow-hidden flex flex-col h-[calc(100vh-5.5rem)] sticky top-18">
      {/* Side Preview Header */}
      <div className="bg-[#12131A] text-white px-4 py-3 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <Eye className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-bold tracking-wide uppercase text-emerald-300 truncate">
              Live Intern View
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => initSidePreview(selectedInternId)}
              title="Refresh preview"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handleFullSwitch}
              disabled={switchingFull}
              title="Open full-page Intern Mode (with Return to Admin button)"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-[11px] font-semibold cursor-pointer"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Full Mode</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Close side preview"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-rose-600 text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Account Selector */}
        <div className="flex items-center gap-2">
          <select
            value={selectedInternId}
            onChange={(e) => setSelectedInternId(e.target.value)}
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-xs text-white focus:outline-none"
          >
            <option value="">My Admin Intern Sandbox (Default)</option>
            {students.map((st) => (
              <option key={st.id} value={st.id}>
                {st.full_name} (@{st.username})
              </option>
            ))}
          </select>
          {previewUser && (
            <span className="px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-[10px] font-intern-mono text-amber-300 shrink-0">
              @{previewUser.username}
            </span>
          )}
        </div>

        {/* Quick Route Strip */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {PREVIEW_ROUTES.map((r) => {
            const active = routePath === r.path;
            return (
              <button
                key={r.path}
                type="button"
                onClick={() => {
                  setRoutePath(r.path);
                  setNonce((n) => n + 1);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                  active ? "bg-white text-slate-900" : "bg-white/10 text-zinc-300 hover:bg-white/20"
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Iframe Body */}
      <div className="flex-1 relative bg-[#F4F7FB] min-h-0">
        {errorMsg ? (
          <div className="p-6 text-xs text-rose-700">{errorMsg}</div>
        ) : loading ? (
          <div className="h-full flex items-center justify-center gap-2 text-xs text-slate-600">
            <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
            <span>Starting isolated Intern Preview session...</span>
          </div>
        ) : (
          <iframe
            key={`${previewUser?.id || "sandbox"}-${routePath}-${nonce}`}
            name="codexpetra_intern_preview"
            src={routePath}
            title="Live Intern View"
            className="w-full h-full border-0 bg-white"
          />
        )}
      </div>
    </div>
  );
}

