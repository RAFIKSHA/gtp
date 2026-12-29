"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  Link2,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type { ProjectTaskStatus, StudentProjectDetailResponse } from "@/types/internship";

interface PendingScreenshot {
  file: File;
  previewUrl: string;
}

const DEFAULT_SELF_CHECKS = [
  { id: "self-1", label: "Work reviewed for accuracy and completeness" },
  { id: "self-2", label: "Screenshot of your completed work is ready" },
  { id: "self-3", label: "Short description of today's progress is written" },
];

const STATUS_PILL: Record<ProjectTaskStatus, { label: string; cls: string }> = {
  locked: { label: "Session locked", cls: "bg-slate-100 text-slate-600 border-slate-200" },
  unlocked: { label: "Unlocked", cls: "bg-blue-50 text-[#1E56E8] border-blue-200" },
  in_progress: { label: "In progress", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  submitted: { label: "Submitted", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  under_review: { label: "Under review", cls: "bg-violet-50 text-violet-700 border-violet-200" },
  changes_requested: { label: "Sent back to fix", cls: "bg-orange-50 text-orange-800 border-orange-200" },
  rejected: { label: "Rejected", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  approved: { label: "Approved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

function TaskBadge({ status }: { status: ProjectTaskStatus }) {
  const meta = STATUS_PILL[status] || STATUS_PILL.locked;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${meta.cls}`}>
      {meta.label}
    </span>
  );
}

interface ProjectDailyWorkspaceProps {
  assignmentId: string;
}

export function ProjectDailyWorkspace({ assignmentId }: ProjectDailyWorkspaceProps) {
  const [data, setData] = useState<StudentProjectDetailResponse | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [showObjectives, setShowObjectives] = useState(false);
  const [selfChecks, setSelfChecks] = useState<string[]>([]);
  const [checklistSaving, setChecklistSaving] = useState(false);

  // Submission state
  const [workSummary, setWorkSummary] = useState("");
  const [showRefUrls, setShowRefUrls] = useState(false);
  const [refUrls, setRefUrls] = useState<string[]>([""]);
  const [screenshots, setScreenshots] = useState<PendingScreenshot[]>([]);
  const [draggingOver, setDraggingOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const loadProject = useCallback(
    async (taskIdOverride?: string | null) => {
      if (!assignmentId) return;
      setLoading(true);
      try {
        const query = taskIdOverride ? `?task_id=${encodeURIComponent(taskIdOverride)}` : "";
        const res = await internApiFetch<StudentProjectDetailResponse>(
          `/student/projects/${assignmentId}${query}`
        );
        setData(res);
        setSelectedTaskId(res.active_task?.task_id ?? null);
        setSelfChecks([]);
        setErrorMsg(null);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Failed to load project workspace.");
      } finally {
        setLoading(false);
      }
    },
    [assignmentId]
  );

  useEffect(() => {
    loadProject(null);
  }, [loadProject]);

  useEffect(() => {
    return () => {
      screenshots.forEach((s) => URL.revokeObjectURL(s.previewUrl));
    };
  }, [screenshots]);

  const handleSelectDay = (taskId: string, isUnlocked: boolean) => {
    if (!isUnlocked) return;
    setSuccessMsg(null);
    setErrorMsg(null);
    loadProject(taskId);
  };

  const handleToggleChecklist = async (itemId: string) => {
    if (!data?.active_task || !data.active_task.can_edit || checklistSaving) return;
    const current = data.active_task.completed_checklist_ids || [];
    const nextIds = current.includes(itemId)
      ? current.filter((id) => id !== itemId)
      : [...current, itemId];

    setData((prev) =>
      prev && prev.active_task
        ? {
            ...prev,
            active_task: {
              ...prev.active_task,
              completed_checklist_ids: nextIds,
              status: prev.active_task.status === "unlocked" ? "in_progress" : prev.active_task.status,
            },
          }
        : prev
    );

    setChecklistSaving(true);
    try {
      const res = await internApiFetch<{
        completed_checklist_ids: string[];
        status: ProjectTaskStatus;
      }>(`/student/projects/${assignmentId}/tasks/${data.active_task.task_id}/checklist`, {
        method: "PATCH",
        body: JSON.stringify({ completed_checklist_ids: nextIds }),
      });
      setData((prev) =>
        prev && prev.active_task
          ? {
              ...prev,
              active_task: {
                ...prev.active_task,
                completed_checklist_ids: res.completed_checklist_ids,
                status: res.status,
              },
            }
          : prev
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save checklist progress.");
      loadProject(selectedTaskId);
    } finally {
      setChecklistSaving(false);
    }
  };

  const ingestFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    const nextItems: PendingScreenshot[] = [];

    for (const file of Array.from(fileList)) {
      if (!validTypes.includes(file.type)) {
        setErrorMsg(`"${file.name}" is not a PNG, JPG, or WebP screenshot.`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg(`"${file.name}" exceeds the 5 MB file size limit.`);
        continue;
      }
      nextItems.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    if (nextItems.length > 0) {
      setErrorMsg(null);
      setScreenshots((prev) => [...prev, ...nextItems]);
    }
  };

  const handleRemoveScreenshot = (idx: number) => {
    setScreenshots((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmitTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.active_task || !assignmentId) return;
    if (!workSummary.trim() || screenshots.length === 0) {
      setErrorMsg("Add both a screenshot and a description to submit.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const fd = new FormData();
      fd.append("work_summary", workSummary.trim());
      fd.append(
        "reference_urls",
        JSON.stringify(refUrls.map((u) => u.trim()).filter(Boolean))
      );
      fd.append(
        "completed_checklist_ids",
        JSON.stringify(data.active_task.completed_checklist_ids || [])
      );
      screenshots.forEach((item) => {
        fd.append("screenshots", item.file);
      });

      await internApiFetch(`/student/projects/${assignmentId}/tasks/${data.active_task.task_id}/submit`, {
        method: "POST",
        body: fd,
      });

      screenshots.forEach((s) => URL.revokeObjectURL(s.previewUrl));
      setScreenshots([]);
      setWorkSummary("");
      setRefUrls([""]);
      setShowRefUrls(false);
      setSuccessMsg("Submitted for review! The next day will unlock once approved and enabled by admin.");
      await loadProject(data.active_task.task_id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Task submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#1E56E8]" />
        <span>Loading daily task workspace...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-6 text-sm text-rose-700 font-medium">
        {errorMsg || "Project workspace unavailable."}
      </div>
    );
  }

  const { project, timeline, active_task } = data;
  const pct = Math.max(0, Math.min(100, project.progress_percentage || 0));
  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (pct / 100) * ringCircumference;

  const canReadySubmit =
    Boolean(active_task?.can_edit) &&
    screenshots.length > 0 &&
    workSummary.trim().length > 0 &&
    !submitting;

  const formattedAssignedDate = project.assigned_date
    ? new Date(`${project.assigned_date}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null;

  const backendChecklist = active_task?.checklist_items || [];
  const deliverablesSeparate =
    Boolean(active_task?.expected_deliverables) &&
    !(active_task?.instructions || "").includes(active_task?.expected_deliverables || "");

  return (
    <div className="space-y-6">
      {/* =====================================================================
          HERO WORKSPACE BANNER + OBJECTIVES + 3 SUMMARY METRICS
      ===================================================================== */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        {/* Top Dark Navy Block */}
        <div className="bg-[#0A1628] text-white px-6 py-6 sm:px-7 sm:py-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#C8F135]">
                Daily Task Workspace
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {project.name}
              </h1>
              {project.description && (
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {project.description}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {formattedAssignedDate && (
                  <span className="px-3 py-1 rounded-full bg-[#152540] border border-white/10 text-slate-200 text-xs font-medium">
                    Assigned {formattedAssignedDate}
                  </span>
                )}
                <span className="px-3 py-1 rounded-full bg-[#152540] border border-white/10 text-slate-200 text-xs font-medium">
                  {project.total_days || project.duration_days} days
                </span>
                <span className="px-3 py-1 rounded-full bg-[#152540] border border-white/10 text-slate-200 text-xs font-medium">
                  Admin reviewed
                </span>
              </div>
            </div>

            {/* Circular Progress Ring */}
            <div className="relative w-24 h-24 shrink-0 self-start sm:self-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  stroke="#1B2B45"
                  strokeWidth="6"
                  fill="none"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  stroke="#B4F02C"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  fill="none"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-bold text-white leading-none">{pct}%</span>
                <span className="text-[11px] text-slate-400 mt-1">
                  {project.completed_days} of {project.total_days}
                </span>
              </div>
            </div>
          </div>

          {/* Numbered Day Strip ("Your N days") */}
          {timeline.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span className="font-semibold text-white">Your {timeline.length} days</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#B4F02C]" />
                  <span>Today</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                  <span>Done</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#1A2A44] border border-white/15" />
                  <span>Locked</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {timeline.map((item) => {
                  const isToday = active_task?.task_id === item.task_id;
                  const isApproved = item.status === "approved";

                  let tileCls =
                    "bg-[#16243D] text-slate-400 border border-white/10 cursor-not-allowed";
                  if (isToday) {
                    tileCls =
                      "bg-[#B4F02C] text-slate-950 font-bold border border-[#B4F02C] shadow-sm cursor-pointer";
                  } else if (isApproved) {
                    tileCls =
                      "bg-emerald-500 text-white font-bold border border-emerald-400 cursor-pointer hover:bg-emerald-600";
                  } else if (item.is_unlocked) {
                    tileCls =
                      "bg-[#1E56E8] text-white font-semibold border border-blue-400 cursor-pointer hover:bg-blue-600";
                  }

                  return (
                    <button
                      key={item.task_id}
                      type="button"
                      disabled={!item.is_unlocked}
                      onClick={() => handleSelectDay(item.task_id, item.is_unlocked)}
                      title={`Day ${item.day_number}: ${item.title}`}
                      className={`flex-1 min-w-[42px] max-w-[84px] h-8 rounded-lg text-xs font-medium transition-colors flex items-center justify-center ${tileCls}`}
                    >
                      {item.day_number}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Collapsible Project Objectives Row */}
        {project.objectives && (
          <div className="border-b border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setShowObjectives((prev) => !prev)}
              className="w-full px-6 py-3 flex items-center gap-1.5 text-xs font-semibold text-[#1E56E8] hover:bg-slate-50 cursor-pointer transition-colors"
            >
              {showObjectives ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <span>{showObjectives ? "Hide project objectives" : "View project objectives"}</span>
            </button>
            {showObjectives && (
              <div className="px-6 pb-4 text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                {project.objectives}
              </div>
            )}
          </div>
        )}

        {/* 3 Compact Metric Cards */}
        <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white">
          <div className="rounded-xl border border-slate-200 px-4 py-3.5 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900 leading-tight">
                {project.completed_days}
              </div>
              <div className="text-xs text-slate-500">Days done</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 px-4 py-3.5 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#1E56E8] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900 leading-tight">
                {project.pending_days}
              </div>
              <div className="text-xs text-slate-500">Days left</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 px-4 py-3.5 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900 leading-tight">
                {project.rejected_tasks}
              </div>
              <div className="text-xs text-slate-500">Sent back to fix</div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          WHAT TO DO TODAY — 3-STEP WORKFLOW STRIP
      ===================================================================== */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900">What to do today</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5 shadow-xs">
            <div className="w-8 h-8 rounded-full bg-[#1E56E8] text-white text-xs font-bold flex items-center justify-center shrink-0">
              1
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Read the task</div>
              <div className="text-xs text-slate-500">
                See the Day {active_task?.day_number ?? 1} instructions
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5 shadow-xs">
            <div className="w-8 h-8 rounded-full bg-[#1E56E8] text-white text-xs font-bold flex items-center justify-center shrink-0">
              2
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Do and check it</div>
              <div className="text-xs text-slate-500">Finish the work and verify it</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3.5 shadow-xs">
            <div className="w-8 h-8 rounded-full bg-[#1E56E8] text-white text-xs font-bold flex items-center justify-center shrink-0">
              3
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Submit proof</div>
              <div className="text-xs text-slate-500">Screenshot and short description</div>
            </div>
          </div>
        </div>
      </section>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-3">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="font-bold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between gap-3">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg(null)} className="font-bold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* =====================================================================
          3-COLUMN WORKSPACE: TIMELINE | STEP 1 & 2 | STEP 3 SUBMIT PROOF
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar: Day-wise timeline */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
            Day-wise timeline
          </h3>

          {timeline.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No daily tasks added yet.</p>
          ) : (
            <div className="mt-3 space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {timeline.map((item) => {
                const isSelected = active_task?.task_id === item.task_id;
                const isUnlocked = item.is_unlocked;

                return (
                  <button
                    key={item.task_id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => handleSelectDay(item.task_id, isUnlocked)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      isSelected
                        ? "bg-[#1E56E8] border-[#1E56E8] text-white shadow-sm cursor-pointer"
                        : isUnlocked
                        ? "bg-slate-50 border-slate-200 text-slate-900 hover:border-blue-300 cursor-pointer"
                        : "bg-white border-slate-200/80 text-slate-600 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wide font-intern-mono ${
                          isSelected ? "text-blue-100" : "text-slate-500"
                        }`}
                      >
                        DAY {String(item.day_number).padStart(2, "0")}
                        {isSelected ? ` · ${item.status.replace("_", " ").toUpperCase()}` : ""}
                      </span>
                      {!isUnlocked ? (
                        <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      ) : !isSelected && item.status === "approved" ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : null}
                    </div>
                    <p
                      className={`text-xs font-semibold mt-1 line-clamp-2 ${
                        isSelected ? "text-white" : isUnlocked ? "text-slate-900" : "text-slate-500"
                      }`}
                    >
                      {item.title}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Center Main Content: Step 1 (Task) & Step 2 (Check Your Work) */}
        <div className="lg:col-span-6 space-y-5">
          {!active_task ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              No unlocked task is assigned yet.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0F172A] text-white font-intern-mono text-xs font-bold">
                      DAY {String(active_task.day_number).padStart(2, "0")}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#1E56E8] text-xs font-bold">
                      +{active_task.points_reward} pts
                    </span>
                  </div>
                  <TaskBadge status={active_task.status} />
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {active_task.title}
                </h2>
              </div>

              {/* Admin feedback banner if present */}
              {active_task.submissions[0]?.admin_feedback && (
                <div
                  className={`p-4 rounded-xl border text-xs space-y-1 ${
                    active_task.status === "approved"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-orange-50 border-orange-200 text-orange-900"
                  }`}
                >
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    <span>Admin review feedback</span>
                  </div>
                  <p>{active_task.submissions[0].admin_feedback}</p>
                </div>
              )}

              {/* STEP 1: YOUR TASK */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Step 1: Your Task
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed space-y-3">
                  <p>{active_task.instructions}</p>

                  {deliverablesSeparate && (
                    <div className="pt-2.5 border-t border-slate-200">
                      <span className="text-xs font-bold text-slate-900 block mb-0.5">
                        Expected output
                      </span>
                      <p className="text-xs sm:text-sm text-slate-700">{active_task.expected_deliverables}</p>
                    </div>
                  )}

                  {active_task.reference_links && active_task.reference_links.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-200 flex flex-wrap gap-2">
                      {active_task.reference_links.map((link, idx) => (
                        <a
                          key={idx}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#1E56E8] hover:underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{link.label || link.url}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* STEP 2: CHECK YOUR WORK */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Step 2: Check Your Work
                  </div>
                  {checklistSaving && (
                    <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                    </span>
                  )}
                </div>

                {backendChecklist.length > 0 ? (
                  <div className="space-y-2.5">
                    {backendChecklist.map((item) => {
                      const checked = active_task.completed_checklist_ids.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={!active_task.can_edit}
                          onClick={() => handleToggleChecklist(item.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border text-left transition-colors ${
                            checked
                              ? "bg-emerald-50/50 border-emerald-200 text-slate-700"
                              : "bg-white border-slate-200 text-slate-800 hover:bg-slate-50"
                          } ${active_task.can_edit ? "cursor-pointer" : "opacity-75 cursor-default"}`}
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span className={`text-xs sm:text-sm font-medium flex-1 ${checked ? "line-through text-slate-400" : ""}`}>
                            {item.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {DEFAULT_SELF_CHECKS.map((chk) => {
                      const checked = selfChecks.includes(chk.id);
                      return (
                        <button
                          key={chk.id}
                          type="button"
                          disabled={!active_task.can_edit}
                          onClick={() =>
                            setSelfChecks((prev) =>
                              prev.includes(chk.id)
                                ? prev.filter((id) => id !== chk.id)
                                : [...prev, chk.id]
                            )
                          }
                          className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border text-left transition-colors ${
                            checked
                              ? "bg-emerald-50/50 border-emerald-200 text-slate-700"
                              : "bg-white border-slate-200 text-slate-800 hover:bg-slate-50"
                          } ${active_task.can_edit ? "cursor-pointer" : "opacity-75 cursor-default"}`}
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span className={`text-xs sm:text-sm font-medium flex-1 ${checked ? "line-through text-slate-400" : ""}`}>
                            {chk.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Submission History for Selected Day */}
              {active_task.submissions.length > 0 && (
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Submissions for Day {String(active_task.day_number).padStart(2, "0")} ({active_task.submissions.length})
                  </div>
                  {active_task.submissions.map((sub) => (
                    <div key={sub.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500 font-medium">
                          Submitted {new Date(sub.submitted_at).toLocaleString()}
                        </span>
                        <div className="flex items-center gap-2">
                          {sub.points_awarded > 0 && (
                            <span className="text-[11px] font-bold text-emerald-700">
                              +{sub.points_awarded} pts
                            </span>
                          )}
                          <TaskBadge status={sub.status} />
                        </div>
                      </div>
                      <p className="text-xs text-slate-800 whitespace-pre-line">{sub.work_summary}</p>
                      {sub.reference_urls && sub.reference_urls.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {sub.reference_urls.map((url, idx) => (
                            <a
                              key={idx}
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E56E8] hover:underline"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span className="truncate max-w-xs">{url}</span>
                            </a>
                          ))}
                        </div>
                      )}
                      {sub.attachments && sub.attachments.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                          {sub.attachments.map((att) => (
                            <button
                              key={att.id}
                              type="button"
                              onClick={() => setPreviewImg(att.file_url)}
                              className="rounded-lg overflow-hidden border border-slate-200 aspect-video bg-white cursor-pointer"
                            >
                              <img
                                src={att.file_url}
                                alt={att.filename || "Submission proof"}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Panel: Step 3 (Submit proof) */}
        <aside className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">Step 3: Submit proof</h3>

            {!active_task ? (
              <p className="text-xs text-slate-500">Select an unlocked day to submit proof.</p>
            ) : active_task.can_edit ? (
              <form onSubmit={handleSubmitTask} className="space-y-4">
                {/* Dropzone */}
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDraggingOver(true);
                  }}
                  onDragLeave={() => setDraggingOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDraggingOver(false);
                    ingestFiles(e.dataTransfer.files);
                  }}
                  className={`block rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
                    draggingOver
                      ? "border-[#1E56E8] bg-blue-50"
                      : "border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50/70"
                  }`}
                >
                  <div className="text-xs font-bold text-[#1E56E8]">
                    Click or drop a screenshot
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    PNG, JPG or WebP · max 5 MB
                  </div>
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => {
                      ingestFiles(e.target.files);
                      e.target.value = "";
                    }}
                    className="hidden"
                  />
                </label>

                {screenshots.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {screenshots.map((item, idx) => (
                      <div
                        key={idx}
                        className="relative rounded-lg overflow-hidden border border-slate-200 aspect-video bg-slate-50"
                      >
                        <img
                          src={item.previewUrl}
                          alt={item.file.name}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveScreenshot(idx)}
                          className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={workSummary}
                    onChange={(e) => setWorkSummary(e.target.value)}
                    placeholder="What did you complete today?"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E56E8]"
                  />
                </div>

                {/* Collapsible Reference URL */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowRefUrls((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E56E8] hover:underline cursor-pointer"
                  >
                    <Link2 className="w-3 h-3" />
                    <span>{showRefUrls ? "Hide reference links" : "Add reference link (optional)"}</span>
                  </button>

                  {showRefUrls && (
                    <div className="mt-2 space-y-2">
                      {refUrls.map((url, idx) => (
                        <div key={idx} className="flex gap-1.5">
                          <input
                            type="url"
                            value={url}
                            onChange={(e) =>
                              setRefUrls((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                            }
                            placeholder="https://..."
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#1E56E8]"
                          />
                          {refUrls.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setRefUrls((prev) => prev.filter((_, i) => i !== idx))}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => setRefUrls((prev) => [...prev, ""])}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#1E56E8] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Another link</span>
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!canReadySubmit}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    canReadySubmit
                      ? "bg-[#1E56E8] hover:bg-[#1746C4] text-white cursor-pointer shadow-xs"
                      : "bg-slate-200 text-slate-500 cursor-not-allowed"
                  }`}
                >
                  {submitting ? "Submitting..." : "Submit for review"}
                </button>

                <p className="text-[11px] text-slate-500 text-center leading-snug">
                  Add both a screenshot and a description to submit.
                </p>
              </form>
            ) : (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5 text-xs text-slate-700">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  {active_task.status === "approved" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-amber-600" />
                  )}
                  <span>
                    {active_task.status === "approved"
                      ? `Day ${String(active_task.day_number).padStart(2, "0")} approved`
                      : "Awaiting admin review"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {active_task.status === "approved"
                    ? "Your work is verified. The next day unlocks once enabled by your administrator."
                    : "Editing is locked while reviewed unless the admin sends this task back to fix or reopens it."}
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>

      {previewImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewImg(null)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewImg(null)}
              className="absolute -top-10 right-0 text-white hover:text-slate-300 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img src={previewImg} alt="Screenshot preview" className="w-full max-h-[82vh] object-contain rounded-xl bg-white" />
          </div>
        </div>
      )}
    </div>
  );
}
