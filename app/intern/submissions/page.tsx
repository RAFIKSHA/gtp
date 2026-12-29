"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  Loader2,
  Send,
  Share2,
  UploadCloud,
  X,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { internApiFetch } from "@/lib/intern/api";
import type {
  DailyWorkSubmissionItem,
  LinkedInActivitySubmissionItem,
  ReviewSubmissionStatus,
} from "@/types/internship";

const STATUS_META: Record<ReviewSubmissionStatus, { label: string; cls: string }> = {
  pending_review: { label: "Pending Review", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  under_review: { label: "Under Review", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  approved: { label: "Approved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  rejected: { label: "Rejected", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  resubmission_required: { label: "Resubmission Required", cls: "bg-orange-50 text-orange-800 border-orange-200" },
};

function StudentSubmissionsContent() {
  const [tab, setTab] = useState<"today" | "history" | "linkedin">("today");
  const [currentDay, setCurrentDay] = useState(1);
  const [dailySubs, setDailySubs] = useState<DailyWorkSubmissionItem[]>([]);
  const [linkedinSubs, setLinkedinSubs] = useState<LinkedInActivitySubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Today's submission form
  const [dayNum, setDayNum] = useState("1");
  const [learningSummary, setLearningSummary] = useState("");
  const [problemsSolved, setProblemsSolved] = useState("0");
  const [problemsAssigned, setProblemsAssigned] = useState("0");
  const [projectSummary, setProjectSummary] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [remarks, setRemarks] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  // Standalone LinkedIn submission
  const [liDay, setLiDay] = useState("1");
  const [liSummary, setLiSummary] = useState("");
  const [liPostUrl, setLiPostUrl] = useState("");
  const [liNotes, setLiNotes] = useState("");
  const [liBusy, setLiBusy] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [todayRes, dailyRes, liRes] = await Promise.all([
        internApiFetch<{
          current_day: number;
          fallback_problems: Array<{ is_self_solved: boolean }>;
          schedule: { coding_problems: Array<{ is_self_solved: boolean }> } | null;
        }>("/student/today"),
        internApiFetch<{ submissions: DailyWorkSubmissionItem[] }>("/student/daily-submissions"),
        internApiFetch<{ submissions: LinkedInActivitySubmissionItem[] }>("/student/linkedin"),
      ]);
      setCurrentDay(todayRes.current_day || 1);
      setDayNum(String(todayRes.current_day || 1));
      setLiDay(String(todayRes.current_day || 1));

      const probs = todayRes.schedule?.coding_problems || [];
      if (probs.length > 0) {
        setProblemsAssigned(String(probs.length));
        setProblemsSolved(String(probs.filter((p) => p.is_self_solved).length));
      } else if (todayRes.fallback_problems?.length) {
        setProblemsAssigned(String(todayRes.fallback_problems.length));
        setProblemsSolved(String(todayRes.fallback_problems.filter((p) => p.is_self_solved).length));
      }

      setDailySubs(dailyRes.submissions || []);
      setLinkedinSubs(liRes.submissions || []);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load submissions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleFileChange = (f: File | null) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!f) {
      setScreenshotFile(null);
      setPreviewUrl(null);
      return;
    }
    const allowed = ["image/png", "image/jpeg", "image/jpg"];
    if (!allowed.includes(f.type)) {
      setErrorMsg("Supported screenshot formats: PNG, JPG, JPEG.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setErrorMsg("Screenshot size must be 5 MB or smaller.");
      return;
    }
    setErrorMsg(null);
    setScreenshotFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  };

  const handleSubmitDaily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!learningSummary.trim() || !screenshotFile) {
      setErrorMsg("Today's learning summary and screenshot upload are required.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const fd = new FormData();
      fd.append("day_number", dayNum);
      fd.append("learning_summary", learningSummary.trim());
      fd.append("problems_solved_count", problemsSolved);
      fd.append("problems_assigned_count", problemsAssigned);
      fd.append("project_work_summary", projectSummary.trim());
      fd.append("linkedin_url", linkedinUrl.trim());
      fd.append("additional_remarks", remarks.trim());
      fd.append("screenshot", screenshotFile);

      await internApiFetch("/student/daily-submissions", { method: "POST", body: fd });
      setLearningSummary("");
      setProjectSummary("");
      setLinkedinUrl("");
      setRemarks("");
      handleFileChange(null);
      setSuccessMsg(`Day ${dayNum.padStart(2, "0")} daily evidence submitted!`);
      await loadAll();
      setTab("history");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to submit daily work.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitLinkedIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liSummary.trim() || !liPostUrl.trim()) return;
    setLiBusy(true);
    setErrorMsg(null);
    try {
      await internApiFetch("/student/linkedin", {
        method: "POST",
        body: JSON.stringify({
          day_number: Number(liDay) || 1,
          learning_summary: liSummary.trim(),
          post_url: liPostUrl.trim(),
          additional_notes: liNotes.trim(),
        }),
      });
      setLiSummary("");
      setLiPostUrl("");
      setLiNotes("");
      setSuccessMsg("LinkedIn activity submitted for admin review.");
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "LinkedIn submission failed.");
    } finally {
      setLiBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
        <span>Loading submission center...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
            Daily Evidence & LinkedIn Sharing
          </div>
          <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Today&apos;s Submission & History
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Upload actual daily coding/learning screenshot evidence for administrator verification and track all review history.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "today", label: "Today's Submission", icon: UploadCloud },
            { id: "history", label: `My Submissions (${dailySubs.length})`, icon: History },
            { id: "linkedin", label: `LinkedIn (${linkedinSubs.length})`, icon: Share2 },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as "today" | "history" | "linkedin")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  active ? "bg-[#6D28D9] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">{errorMsg}</div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{successMsg}</div>
      )}

      {/* TAB 1: TODAY'S SUBMISSION FORM */}
      {tab === "today" && (
        <form onSubmit={handleSubmitDaily} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Internship Day *</label>
              <input
                type="number"
                min={1}
                required
                value={dayNum}
                onChange={(e) => setDayNum(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <span className="text-[11px] text-slate-500">Current scheduled day: Day {currentDay}</span>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Coding Problems Solved</label>
              <input
                type="number"
                min={0}
                value={problemsSolved}
                onChange={(e) => setProblemsSolved(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Problems Assigned</label>
              <input
                type="number"
                min={0}
                value={problemsAssigned}
                onChange={(e) => setProblemsAssigned(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Today&apos;s Learning Summary *</label>
            <textarea
              rows={3}
              required
              value={learningSummary}
              onChange={(e) => setLearningSummary(e.target.value)}
              placeholder="Summarize what concepts, practice exercises, and coding problems you worked on today..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Project Work Summary</label>
              <textarea
                rows={2}
                value={projectSummary}
                onChange={(e) => setProjectSummary(e.target.value)}
                placeholder="Progress made on project milestones..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">LinkedIn Activity URL</label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://www.linkedin.com/posts/..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Daily Work Screenshot Evidence (PNG / JPG / JPEG · max 5 MB) *
            </label>
            <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:border-[#6D28D9] cursor-pointer">
              <UploadCloud className="w-6 h-6 text-[#6D28D9] mb-1.5" />
              <span className="text-xs font-semibold text-slate-800">
                {screenshotFile ? "Replace selected screenshot" : "Click to upload daily work screenshot"}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
            {previewUrl && (
              <div className="mt-3 relative inline-block">
                <img src={previewUrl} alt="Preview" className="max-h-48 rounded-xl border border-slate-200" />
                <button
                  type="button"
                  onClick={() => handleFileChange(null)}
                  className="absolute top-2 right-2 p-1 rounded-full bg-black/70 text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Remarks</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? "Submitting..." : "Submit Today's Work"}</span>
          </button>
        </form>
      )}

      {/* TAB 2: MY SUBMISSIONS HISTORY */}
      {tab === "history" && (
        <div className="space-y-4">
          {dailySubs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              No daily submissions yet.
            </div>
          ) : (
            dailySubs.map((sub) => {
              const badge = STATUS_META[sub.status] || STATUS_META.pending_review;
              return (
                <div key={sub.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-[#12131A] text-white font-intern-mono text-xs font-bold">
                        Day {String(sub.day_number).padStart(2, "0")}
                      </span>
                      <span className="text-xs text-slate-500">{new Date(sub.submitted_at).toLocaleString()}</span>
                      <span className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                    {sub.points_awarded > 0 && (
                      <span className="text-xs font-bold text-emerald-700">+{sub.points_awarded} pts</span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line">{sub.learning_summary}</p>
                  <div className="text-xs text-slate-600">
                    Coding problems solved: <strong>{sub.problems_solved_count}/{sub.problems_assigned_count}</strong>
                  </div>
                  {sub.admin_feedback && (
                    <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-xs text-orange-900">
                      <AlertCircle className="w-3.5 h-3.5 inline mr-1.5" />
                      <strong>Admin Feedback:</strong> {sub.admin_feedback}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxImg(sub.screenshot_url)}
                    className="rounded-xl overflow-hidden border border-slate-200 max-h-40 cursor-pointer"
                  >
                    <img src={sub.screenshot_url} alt="Submission evidence" className="max-h-40 object-contain" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: LINKEDIN ACTIVITIES */}
      {tab === "linkedin" && (
        <div className="space-y-5">
          <form onSubmit={handleSubmitLinkedIn} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Submit LinkedIn Learning Activity</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Internship Day</label>
                <input
                  type="number"
                  min={1}
                  value={liDay}
                  onChange={(e) => setLiDay(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">LinkedIn Post URL *</label>
                <input
                  type="url"
                  required
                  value={liPostUrl}
                  onChange={(e) => setLiPostUrl(e.target.value)}
                  placeholder="https://www.linkedin.com/posts/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>
            <textarea
              rows={2}
              required
              value={liSummary}
              onChange={(e) => setLiSummary(e.target.value)}
              placeholder="Today's learning summary *"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={liNotes}
              onChange={(e) => setLiNotes(e.target.value)}
              placeholder="Optional description..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              disabled={liBusy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E56E8] text-white text-xs font-semibold cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{liBusy ? "Submitting..." : "Submit LinkedIn Post"}</span>
            </button>
          </form>

          <div className="space-y-3">
            {linkedinSubs.map((li) => {
              const badge = STATUS_META[li.status] || STATUS_META.pending_review;
              return (
                <div key={li.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#12131A] text-white font-intern-mono text-xs font-bold">
                        Day {String(li.day_number).padStart(2, "0")}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {li.status === "approved" ? <CheckCircle2 className="w-3.5 h-3.5 inline text-emerald-600 mr-1" /> : <Clock className="w-3.5 h-3.5 inline text-amber-600 mr-1" />}
                      {new Date(li.submitted_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-800">{li.learning_summary}</p>
                  <a href={li.post_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E56E8] hover:underline">
                    <ExternalLink className="w-3.5 h-3.5" /> View Post
                  </a>
                  {li.admin_feedback && (
                    <p className="text-xs text-orange-800 bg-orange-50 border border-orange-200 rounded-lg p-2">
                      <strong>Feedback:</strong> {li.admin_feedback}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setLightboxImg(null)} className="absolute -top-10 right-0 text-white cursor-pointer">
              <X className="w-6 h-6" />
            </button>
            <img src={lightboxImg} alt="Screenshot preview" className="w-full max-h-[82vh] object-contain rounded-xl bg-white" />
          </div>
        </div>
      )}
    </div>
  );
}

export default function InternSubmissionsPage() {
  return (
    <InternShell requiredRole="student">
      {() => <StudentSubmissionsContent />}
    </InternShell>
  );
}
