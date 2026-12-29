"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Eye,
  Loader2,
  RotateCcw,
  Share2,
  X,
  XCircle,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type {
  DailyWorkSubmissionItem,
  LinkedInActivitySubmissionItem,
  ReviewSubmissionStatus,
  StudentPerformanceStats,
} from "@/types/internship";

interface ReportRow {
  intern_id: string;
  full_name: string;
  username: string;
  batch: string;
  stack_name: string;
  skill_level: string;
  total_points: number;
  performance: StudentPerformanceStats;
}

const REVIEW_BADGE: Record<ReviewSubmissionStatus, { label: string; cls: string }> = {
  pending_review: { label: "Pending Review", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  under_review: { label: "Under Review", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  approved: { label: "Approved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  rejected: { label: "Rejected", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  resubmission_required: { label: "Resubmission Required", cls: "bg-orange-50 text-orange-800 border-orange-200" },
};

interface AdminDailyAndLinkedInReviewsTabProps {
  mode: "daily" | "linkedin" | "reports";
  onOpenStudentWorkspace?: (internId: string) => void;
  onChanged: () => void;
}

export function AdminDailyAndLinkedInReviewsTab({
  mode,
  onOpenStudentWorkspace,
  onChanged,
}: AdminDailyAndLinkedInReviewsTabProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dailySubs, setDailySubs] = useState<DailyWorkSubmissionItem[]>([]);
  const [liSubs, setLiSubs] = useState<LinkedInActivitySubmissionItem[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [pointsMap, setPointsMap] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = statusFilter !== "all" ? `?status=${statusFilter}` : "";
      if (mode === "daily") {
        const res = await internApiFetch<{ submissions: DailyWorkSubmissionItem[] }>(
          `/admin/daily-submissions${q}`
        );
        setDailySubs(res.submissions || []);
      } else if (mode === "linkedin") {
        const res = await internApiFetch<{ submissions: LinkedInActivitySubmissionItem[] }>(
          `/admin/linkedin-submissions${q}`
        );
        setLiSubs(res.submissions || []);
      } else {
        const res = await internApiFetch<{ reports: ReportRow[] }>("/admin/performance-reports");
        setReports(res.reports || []);
      }
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, [mode, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleReview = async (
    kind: "daily-submissions" | "linkedin-submissions",
    id: string,
    action: "approve" | "reject" | "resubmission_required",
    defaultPts: number
  ) => {
    const feedback = (feedbackMap[id] || "").trim();
    if ((action === "reject" || action === "resubmission_required") && !feedback) {
      setErrorMsg("Please enter admin feedback before rejecting or requesting resubmission.");
      return;
    }
    setBusyKey(`${id}-${action}`);
    setErrorMsg(null);
    try {
      const payload: Record<string, unknown> = { action, admin_feedback: feedback };
      if (action === "approve") {
        payload.points_awarded = pointsMap[id] ? Number(pointsMap[id]) : defaultPts;
      }
      await internApiFetch(`/admin/${kind}/${id}/review`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await load();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Review failed.");
    } finally {
      setBusyKey(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {mode !== "reports" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap gap-1.5">
          {["all", "pending_review", "approved", "resubmission_required", "rejected"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                statusFilter === st ? "bg-[#6D28D9] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex justify-between">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="font-bold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* MODE: DAILY WORK SUBMISSIONS TABLE + REVIEW */}
      {mode === "daily" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {dailySubs.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">No daily screenshot submissions match this filter.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Day</th>
                    <th className="px-4 py-3">Problems</th>
                    <th className="px-4 py-3">Summary & Screenshot</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Review Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {dailySubs.map((sub) => {
                    const badge = REVIEW_BADGE[sub.status] || REVIEW_BADGE.pending_review;
                    return (
                      <tr key={sub.id} className="align-top">
                        <td className="px-4 py-4 font-semibold text-slate-900">
                          {sub.intern_name}
                          <div className="text-[11px] font-normal text-slate-500">@{sub.intern_username}</div>
                        </td>
                        <td className="px-4 py-4 font-intern-mono font-bold text-slate-800">
                          Day {String(sub.day_number).padStart(2, "0")}
                        </td>
                        <td className="px-4 py-4 font-semibold text-slate-700">
                          {sub.problems_solved_count}/{sub.problems_assigned_count || "—"}
                        </td>
                        <td className="px-4 py-4 max-w-sm space-y-2">
                          <p className="text-slate-800 whitespace-pre-line">{sub.learning_summary}</p>
                          {sub.project_work_summary && (
                            <p className="text-[11px] text-slate-600">Project: {sub.project_work_summary}</p>
                          )}
                          {sub.linkedin_url && (
                            <a
                              href={sub.linkedin_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" /> LinkedIn Post
                            </a>
                          )}
                          <div>
                            <button
                              type="button"
                              onClick={() => setPreviewImg(sub.screenshot_url)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> View Screenshot
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-semibold ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-4 py-4 space-y-2 min-w-[240px]">
                          <input
                            type="text"
                            value={feedbackMap[sub.id] ?? sub.admin_feedback ?? ""}
                            onChange={(e) => setFeedbackMap((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                            placeholder="Review feedback..."
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                          />
                          <div className="flex flex-wrap items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              value={pointsMap[sub.id] ?? "20"}
                              onChange={(e) => setPointsMap((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                              className="w-16 px-2 py-1 rounded-lg border border-slate-200 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => handleReview("daily-submissions", sub.id, "approve", 20)}
                              disabled={busyKey === `${sub.id}-approve`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReview("daily-submissions", sub.id, "resubmission_required", 0)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" /> Resubmit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReview("daily-submissions", sub.id, "reject", 0)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              <XCircle className="w-3 h-3" /> Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODE: LINKEDIN REVIEWS */}
      {mode === "linkedin" && (
        <div className="space-y-3">
          {liSubs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              No LinkedIn activity submissions found.
            </div>
          ) : (
            liSubs.map((sub) => {
              const badge = REVIEW_BADGE[sub.status] || REVIEW_BADGE.pending_review;
              return (
                <div key={sub.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Share2 className="w-4 h-4 text-[#1E56E8]" />
                        <span className="font-intern-mono text-xs font-bold text-slate-800">
                          Day {String(sub.day_number).padStart(2, "0")}
                        </span>
                        <span className="text-sm font-bold text-slate-900">{sub.intern_name}</span>
                        <span className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 mt-2">{sub.learning_summary}</p>
                      <a
                        href={sub.post_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-xs font-semibold text-[#1E56E8] hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Open Original LinkedIn Post
                      </a>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={feedbackMap[sub.id] ?? sub.admin_feedback ?? ""}
                      onChange={(e) => setFeedbackMap((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                      placeholder="Feedback..."
                      className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={pointsMap[sub.id] ?? "15"}
                      onChange={(e) => setPointsMap((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                      className="w-16 px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleReview("linkedin-submissions", sub.id, "approve", 15)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview("linkedin-submissions", sub.id, "resubmission_required", 0)}
                      className="px-3 py-1.5 rounded-lg bg-orange-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      Resubmit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview("linkedin-submissions", sub.id, "reject", 0)}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* MODE: COHORT PERFORMANCE & REPORTS */}
      {mode === "reports" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#6D28D9]" />
            <h3 className="text-sm font-bold text-slate-900">Student Performance & Progress Reports</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Stack / Level</th>
                  <th className="px-4 py-3">Day</th>
                  <th className="px-4 py-3">Learning</th>
                  <th className="px-4 py-3">Coding</th>
                  <th className="px-4 py-3">Projects</th>
                  <th className="px-4 py-3">LinkedIn</th>
                  <th className="px-4 py-3">Daily Logs</th>
                  <th className="px-4 py-3">Points</th>
                  <th className="px-4 py-3">Workspace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {reports.map((r) => (
                  <tr key={r.intern_id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {r.full_name}
                      <div className="text-[11px] font-normal text-slate-500">{r.batch}</div>
                    </td>
                    <td className="px-4 py-3">
                      {r.stack_name}
                      <div className="text-[11px] text-slate-500 capitalize">{r.skill_level}</div>
                    </td>
                    <td className="px-4 py-3 font-intern-mono font-bold">
                      {r.performance.current_day}/{r.performance.duration_days}
                    </td>
                    <td className="px-4 py-3">
                      {r.performance.learning.completed}/{r.performance.learning.assigned}
                    </td>
                    <td className="px-4 py-3">
                      {r.performance.coding.self_solved} ({r.performance.coding.admin_verified} ver.)
                    </td>
                    <td className="px-4 py-3">
                      {r.performance.projects.completed_milestones}/{r.performance.projects.total_milestones}
                    </td>
                    <td className="px-4 py-3">
                      {r.performance.linkedin.approved}/{r.performance.linkedin.submitted}
                    </td>
                    <td className="px-4 py-3">
                      {r.performance.daily_submissions.approved} ok / {r.performance.daily_submissions.missing} miss
                    </td>
                    <td className="px-4 py-3 font-bold text-[#6D28D9]">{r.total_points}</td>
                    <td className="px-4 py-3">
                      {onOpenStudentWorkspace && (
                        <button
                          type="button"
                          onClick={() => onOpenStudentWorkspace(r.intern_id)}
                          className="px-2.5 py-1 rounded-lg bg-[#6D28D9] text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Open 360°
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {previewImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewImg(null)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setPreviewImg(null)} className="absolute -top-10 right-0 text-white cursor-pointer">
              <X className="w-6 h-6" />
            </button>
            <img src={previewImg} alt="Daily screenshot preview" className="w-full max-h-[82vh] object-contain rounded-xl bg-white" />
          </div>
        </div>
      )}
    </div>
  );
}
