"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  Loader2,
  X,
  XCircle,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type {
  InternStepSubmissionItem,
  InternTaskSubmissionItem,
} from "@/types/internship";

interface AdminSubmissionsTabProps {
  onChanged: () => void;
}

export function AdminSubmissionsTab({ onChanged }: AdminSubmissionsTabProps) {
  const [filterStatus, setFilterStatus] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [stepSubs, setStepSubs] = useState<InternStepSubmissionItem[]>([]);
  const [taskSubs, setTaskSubs] = useState<InternTaskSubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [pointsMap, setPointsMap] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await internApiFetch<{
        step_submissions: InternStepSubmissionItem[];
        task_submissions: InternTaskSubmissionItem[];
      }>(`/admin/submissions?status=${filterStatus}`);
      setStepSubs(res.step_submissions);
      setTaskSubs(res.task_submissions);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load submissions.");
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    load();
  }, [load]);

  const handleReview = async (
    kind: "step" | "task",
    submissionId: string,
    action: "approve" | "reject",
    defaultPoints: number
  ) => {
    const key = `${kind}-${submissionId}`;
    const feedback = (feedbackMap[key] || "").trim();
    if (action === "reject" && !feedback) {
      setErrorMsg("Please enter feedback explaining why this submission is rejected.");
      return;
    }

    setBusyId(key);
    setErrorMsg(null);
    try {
      const ptsRaw = pointsMap[key];
      const payload: Record<string, unknown> = {
        action,
        admin_feedback: feedback,
      };
      if (action === "approve") {
        payload.points_awarded = ptsRaw ? Number(ptsRaw) : defaultPoints;
      }

      await internApiFetch(`/admin/submissions/${kind}/${submissionId}/review`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await load();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Review action failed.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Screenshot Submissions Queue
          </h2>
          <p className="text-xs text-slate-500">
            Review practical step & daily task screenshot evidence. Approving a step unlocks the next step automatically.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
          {(["pending", "approved", "rejected", "all"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                filterStatus === st
                  ? "bg-[#0F3D3E] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-[#0F3D3E]" />
          <span>Loading submissions...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Practical Step Submissions */}
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Practical Module Step Submissions ({stepSubs.length})
              </h3>
            </div>
            {stepSubs.length === 0 ? (
              <div className="p-5 text-xs text-slate-500">
                No {filterStatus === "all" ? "" : filterStatus} step submissions.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {stepSubs.map((sub) => {
                  const key = `step-${sub.id}`;
                  const defaultPts = sub.step_points_reward ?? 10;
                  return (
                    <div key={sub.id} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      <div className="lg:col-span-3">
                        <button
                          type="button"
                          onClick={() => setPreviewImg(sub.screenshot_url)}
                          className="group relative block w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-100 cursor-pointer"
                        >
                          <img
                            src={sub.screenshot_url}
                            alt="Step proof"
                            className="w-full h-36 object-cover"
                          />
                          <span className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                            <Eye className="w-4 h-4" /> Enlarge
                          </span>
                        </button>
                      </div>

                      <div className="lg:col-span-5 space-y-1.5 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-slate-900">{sub.intern_name}</span>
                          <span className="text-slate-500">(@{sub.intern_username})</span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold capitalize">
                            {sub.status}
                          </span>
                        </div>
                        <p className="font-semibold text-[#0F3D3E]">
                          {sub.module_title} · Step {sub.step_order}: {sub.step_title}
                        </p>
                        <p className="text-slate-700 whitespace-pre-line bg-slate-50 border border-slate-200 rounded p-2.5">
                          {sub.description}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Submitted {new Date(sub.submitted_at).toLocaleString()}
                        </p>
                      </div>

                      <div className="lg:col-span-4 space-y-2.5">
                        {sub.status === "pending" ? (
                          <>
                            <div className="flex items-center gap-2">
                              <label className="text-[11px] font-semibold text-slate-600 shrink-0">
                                Points:
                              </label>
                              <input
                                type="number"
                                min={0}
                                placeholder={String(defaultPts)}
                                value={pointsMap[key] ?? String(defaultPts)}
                                onChange={(e) =>
                                  setPointsMap((p) => ({ ...p, [key]: e.target.value }))
                                }
                                className="w-24 px-2.5 py-1 text-xs rounded border border-slate-300"
                              />
                            </div>
                            <textarea
                              rows={2}
                              placeholder="Review feedback (required for rejection)..."
                              value={feedbackMap[key] || ""}
                              onChange={(e) =>
                                setFeedbackMap((p) => ({ ...p, [key]: e.target.value }))
                              }
                              className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busyId === key}
                                onClick={() =>
                                  handleReview("step", sub.id, "approve", defaultPts)
                                }
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                disabled={busyId === key}
                                onClick={() =>
                                  handleReview("step", sub.id, "reject", defaultPts)
                                }
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                            <p className="font-semibold text-slate-800">
                              Reviewed by {sub.reviewed_by_name || "Admin"} · {sub.points_awarded} pts
                            </p>
                            {sub.admin_feedback && (
                              <p className="text-slate-600">{sub.admin_feedback}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Daily Task Submissions */}
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Daily Task Submissions ({taskSubs.length})
              </h3>
            </div>
            {taskSubs.length === 0 ? (
              <div className="p-5 text-xs text-slate-500">
                No {filterStatus === "all" ? "" : filterStatus} daily task submissions.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {taskSubs.map((sub) => {
                  const key = `task-${sub.id}`;
                  const defaultPts = sub.task_points_reward ?? 20;
                  return (
                    <div key={sub.id} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      <div className="lg:col-span-3">
                        <button
                          type="button"
                          onClick={() => setPreviewImg(sub.screenshot_url)}
                          className="group relative block w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-100 cursor-pointer"
                        >
                          <img
                            src={sub.screenshot_url}
                            alt="Task proof"
                            className="w-full h-36 object-cover"
                          />
                          <span className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                            <Eye className="w-4 h-4" /> Enlarge
                          </span>
                        </button>
                      </div>

                      <div className="lg:col-span-5 space-y-1.5 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-slate-900">{sub.intern_name}</span>
                          <span className="text-slate-500">(@{sub.intern_username})</span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold capitalize">
                            {sub.status}
                          </span>
                        </div>
                        <p className="font-semibold text-[#0F3D3E]">{sub.task_title}</p>
                        <p className="text-slate-700 whitespace-pre-line bg-slate-50 border border-slate-200 rounded p-2.5">
                          {sub.notes}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Submitted {new Date(sub.submitted_at).toLocaleString()}
                        </p>
                      </div>

                      <div className="lg:col-span-4 space-y-2.5">
                        {sub.status === "pending" ? (
                          <>
                            <div className="flex items-center gap-2">
                              <label className="text-[11px] font-semibold text-slate-600 shrink-0">
                                Points:
                              </label>
                              <input
                                type="number"
                                min={0}
                                value={pointsMap[key] ?? String(defaultPts)}
                                onChange={(e) =>
                                  setPointsMap((p) => ({ ...p, [key]: e.target.value }))
                                }
                                className="w-24 px-2.5 py-1 text-xs rounded border border-slate-300"
                              />
                            </div>
                            <textarea
                              rows={2}
                              placeholder="Review feedback (required for rejection)..."
                              value={feedbackMap[key] || ""}
                              onChange={(e) =>
                                setFeedbackMap((p) => ({ ...p, [key]: e.target.value }))
                              }
                              className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busyId === key}
                                onClick={() =>
                                  handleReview("task", sub.id, "approve", defaultPts)
                                }
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                disabled={busyId === key}
                                onClick={() =>
                                  handleReview("task", sub.id, "reject", defaultPts)
                                }
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                            <p className="font-semibold text-slate-800">
                              Reviewed by {sub.reviewed_by_name || "Admin"} · {sub.points_awarded} pts
                            </p>
                            {sub.admin_feedback && (
                              <p className="text-slate-600">{sub.admin_feedback}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Screenshot Lightbox Modal */}
      {previewImg && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-4"
          onClick={() => setPreviewImg(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Screenshot Preview</span>
              <button
                type="button"
                onClick={() => setPreviewImg(null)}
                className="p-1 rounded hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-950 flex justify-center">
              <img
                src={previewImg}
                alt="Full submission evidence"
                className="max-h-[78vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
