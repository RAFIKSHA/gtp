"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  ExternalLink,
  Loader2,
  Lock,
  Plus,
  Send,
  Square,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { internApiFetch } from "@/lib/intern/api";
import type { ProjectTaskStatus, StudentProjectDetailResponse } from "@/types/internship";

const STATUS_BADGE: Record<ProjectTaskStatus, { label: string; cls: string }> = {
  locked: { label: "Locked", cls: "bg-stone-100 text-stone-600 border-stone-200" },
  unlocked: { label: "Unlocked", cls: "bg-violet-50 text-[#6D28D9] border-violet-200" },
  in_progress: { label: "In Progress", cls: "bg-blue-50 text-blue-700 border-blue-200" },
  submitted: { label: "Submitted", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  under_review: { label: "Under Review", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  changes_requested: { label: "Changes Requested", cls: "bg-orange-50 text-orange-800 border-orange-200" },
  rejected: { label: "Rejected", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  approved: { label: "Approved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

function StatusPill({ status }: { status: ProjectTaskStatus }) {
  const meta = STATUS_BADGE[status] || STATUS_BADGE.locked;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[11px] font-semibold ${meta.cls}`}>
      {meta.label}
    </span>
  );
}

interface PendingScreenshot {
  file: File;
  previewUrl: string;
}

function ProjectWorkspaceContent() {
  const params = useParams<{ assignmentId: string }>();
  const assignmentId = params?.assignmentId;

  const [data, setData] = useState<StudentProjectDetailResponse | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Submission form state
  const [workSummary, setWorkSummary] = useState("");
  const [refUrls, setRefUrls] = useState<string[]>([""]);
  const [screenshots, setScreenshots] = useState<PendingScreenshot[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [checklistSaving, setChecklistSaving] = useState(false);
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

  // Revoke object URLs on unmount/cleanup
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

    // Optimistic update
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

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validExts = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    const nextItems: PendingScreenshot[] = [];

    for (const file of files) {
      if (!validExts.includes(file.type)) {
        setErrorMsg(`Unsupported file "${file.name}". Please upload PNG, JPG, or WebP screenshots.`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg(`"${file.name}" exceeds the 5 MB per-file limit.`);
        continue;
      }
      nextItems.push({ file, previewUrl: URL.createObjectURL(file) });
    }

    setScreenshots((prev) => [...prev, ...nextItems]);
    e.target.value = "";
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
    if (!workSummary.trim()) {
      setErrorMsg("Please summarize the work completed for today's task.");
      return;
    }
    if (screenshots.length === 0) {
      setErrorMsg("Please upload at least one screenshot as proof of completion.");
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
      setSuccessMsg(
        "Task submitted successfully for admin review. The next day will unlock once the administrator approves and enables it."
      );
      await loadProject(data.active_task.task_id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Task submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-zinc-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
        <span>Loading project workspace...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-6 space-y-3">
        <p className="text-sm text-rose-700 font-semibold">{errorMsg || "Project unavailable."}</p>
        <Link href="/intern/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    );
  }

  const { project, timeline, active_task } = data;

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Project Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
        <Link
          href="/intern/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to My Projects</span>
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
              <span>Project Daily Task Workspace</span>
              {project.assigned_date && (
                <span className="text-zinc-500 font-semibold inline-flex items-center gap-1 normal-case">
                  • <Calendar className="w-3 h-3" /> Assigned {project.assigned_date}
                </span>
              )}
              <span className="text-zinc-500 font-semibold normal-case">
                • Duration: {project.duration_days} Days
              </span>
            </div>
            <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-zinc-900">
              {project.name}
            </h1>
            {project.description && (
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed max-w-3xl">
                {project.description}
              </p>
            )}
            {project.objectives && (
              <div className="mt-2 p-3 rounded-xl bg-[#FAF9F7] border border-stone-200 text-xs text-zinc-700 max-w-3xl">
                <span className="font-bold text-zinc-900">Objectives: </span>
                {project.objectives}
              </div>
            )}
          </div>

          <div className="w-full lg:w-64 p-4 rounded-xl bg-[#FAF9F7] border border-stone-200 shrink-0 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700">
              <span>Overall Progress</span>
              <span>{project.progress_percentage}%</span>
            </div>
            <div className="h-2 rounded-full bg-stone-200 overflow-hidden">
              <div
                className="h-full bg-[#6D28D9] rounded-full transition-all"
                style={{ width: `${project.progress_percentage}%` }}
              />
            </div>
            <p className="text-[11px] text-zinc-500">
              {project.completed_days} of {project.total_days} tasks approved
            </p>
          </div>
        </div>

        {/* 5 Progress Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <div className="text-[11px] font-semibold text-emerald-700">Completed Days</div>
            <div className="text-lg font-bold text-emerald-900">{project.completed_days}</div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-[11px] font-semibold text-zinc-600">Pending Days</div>
            <div className="text-lg font-bold text-zinc-900">{project.pending_days}</div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-[11px] font-semibold text-zinc-600">Locked Days</div>
            <div className="text-lg font-bold text-zinc-700">{project.locked_days}</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
            <div className="text-[11px] font-semibold text-amber-800">Submitted Tasks</div>
            <div className="text-lg font-bold text-amber-900">{project.submitted_tasks}</div>
          </div>
          <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 col-span-2 sm:col-span-1">
            <div className="text-[11px] font-semibold text-rose-700">Rejected / Revisions</div>
            <div className="text-lg font-bold text-rose-900">{project.rejected_tasks}</div>
          </div>
        </div>
      </div>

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

      {/* Workspace Grid: Left Day-Wise Timeline | Right Today's Assigned Task & Submission */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar: Day-Wise Timeline */}
        <aside className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2">
            <h2 className="font-intern-serif text-base font-bold text-zinc-900 px-1 pb-2 border-b border-stone-200">
              Day-Wise Timeline
            </h2>

            {timeline.length === 0 ? (
              <p className="text-xs text-zinc-500 p-3">No daily tasks configured yet.</p>
            ) : (
              <div className="space-y-1.5 max-h-[65vh] overflow-y-auto pr-1">
                {timeline.map((item) => {
                  const isActive = active_task?.task_id === item.task_id;
                  return (
                    <button
                      key={item.task_id}
                      type="button"
                      disabled={!item.is_unlocked}
                      onClick={() => handleSelectDay(item.task_id, item.is_unlocked)}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        !item.is_unlocked
                          ? "bg-stone-50 border-stone-200 opacity-65 cursor-not-allowed"
                          : isActive
                          ? "bg-violet-50/70 border-[#6D28D9] ring-1 ring-[#6D28D9]/20 cursor-pointer"
                          : "bg-white border-stone-200 hover:bg-[#FAF9F7] cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-intern-mono text-[11px] font-bold text-zinc-700">
                          Day {String(item.day_number).padStart(2, "0")}
                        </span>
                        {!item.is_unlocked ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-stone-500">
                            <Lock className="w-3 h-3" />
                            Session Locked
                          </span>
                        ) : (
                          <StatusPill status={item.status} />
                        )}
                      </div>
                      <p className="text-xs font-semibold text-zinc-900 mt-1 line-clamp-1">
                        {item.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Right Main Content: Today's Assigned Task + Submission */}
        <div className="lg:col-span-8 space-y-6">
          {!active_task ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-xs text-zinc-500">
              No unlocked task is available yet on this project.
            </div>
          ) : (
            <>
              {/* Today's Assigned Task Card */}
              <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-stone-200">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                        Today&apos;s Assigned Task
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#12131A] text-white text-[11px] font-bold font-intern-mono">
                        Day {String(active_task.day_number).padStart(2, "0")}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-violet-50 border border-violet-200 text-[#6D28D9] text-[11px] font-semibold">
                        +{active_task.points_reward} pts
                      </span>
                    </div>
                    <h2 className="font-intern-serif text-xl sm:text-2xl font-bold text-zinc-900 mt-1.5">
                      {active_task.title}
                    </h2>
                  </div>
                  <StatusPill status={active_task.status} />
                </div>

                {/* Detailed Instructions */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Detailed Instructions
                  </h3>
                  <div className="p-4 rounded-xl bg-[#FAF9F7] border border-stone-200 text-xs sm:text-sm text-zinc-800 whitespace-pre-line leading-relaxed">
                    {active_task.instructions}
                  </div>
                </div>

                {/* Expected Deliverables */}
                {active_task.expected_deliverables && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      Expected Deliverables
                    </h3>
                    <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200 text-xs sm:text-sm text-zinc-800 whitespace-pre-line leading-relaxed">
                      {active_task.expected_deliverables}
                    </div>
                  </div>
                )}

                {/* Reference Links */}
                {active_task.reference_links && active_task.reference_links.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      Reference Links
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {active_task.reference_links.map((link, idx) => (
                        <a
                          key={idx}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-50 hover:bg-violet-50 border border-stone-200 hover:border-violet-200 text-xs font-semibold text-[#6D28D9]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{link.label || link.url}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Task Checklist */}
                {active_task.checklist_items && active_task.checklist_items.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                        Task Checklist ({active_task.completed_checklist_ids.length}/
                        {active_task.checklist_items.length})
                      </h3>
                      {checklistSaving && (
                        <span className="text-[11px] text-zinc-500 inline-flex items-center gap-1">
                          <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                        </span>
                      )}
                    </div>
                    <div className="space-y-2">
                      {active_task.checklist_items.map((item) => {
                        const checked = active_task.completed_checklist_ids.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled={!active_task.can_edit}
                            onClick={() => handleToggleChecklist(item.id)}
                            className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
                              checked
                                ? "bg-emerald-50/50 border-emerald-200 text-emerald-950"
                                : "bg-white border-stone-200 text-zinc-800 hover:bg-stone-50"
                            } ${!active_task.can_edit ? "opacity-75 cursor-default" : "cursor-pointer"}`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-zinc-400 shrink-0" />
                            )}
                            <span className={`text-xs font-medium flex-1 ${checked ? "line-through text-zinc-500" : ""}`}>
                              {item.title}
                            </span>
                            {item.is_required && (
                              <span className="text-[10px] font-semibold text-zinc-400 uppercase">Required</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>

              {/* Daily Task Submission Form OR Status Notice */}
              <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
                <h3 className="font-intern-serif text-lg font-bold text-zinc-900">
                  Daily Task Submission
                </h3>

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
                      <span>Admin Review Feedback</span>
                    </div>
                    <p>{active_task.submissions[0].admin_feedback}</p>
                  </div>
                )}

                {active_task.can_edit ? (
                  <form onSubmit={handleSubmitTask} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                        Work Summary *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={workSummary}
                        onChange={(e) => setWorkSummary(e.target.value)}
                        placeholder="Describe what you implemented, tested, and verified for this day's deliverable..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#6D28D9]"
                      />
                    </div>

                    {/* Reference URLs */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-zinc-700">
                          Reference URLs (GitHub PR, Colab Notebook, Live Preview)
                        </label>
                        <button
                          type="button"
                          onClick={() => setRefUrls((prev) => [...prev, ""])}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D9] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add URL</span>
                        </button>
                      </div>
                      <div className="space-y-2">
                        {refUrls.map((url, idx) => (
                          <div key={idx} className="flex gap-2">
                            <input
                              type="url"
                              value={url}
                              onChange={(e) =>
                                setRefUrls((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                              }
                              placeholder="https://..."
                              className="flex-1 px-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#6D28D9]"
                            />
                            {refUrls.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setRefUrls((prev) => prev.filter((_, i) => i !== idx))}
                                className="px-2.5 rounded-xl border border-stone-200 text-zinc-500 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Multi-Screenshot Upload */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-zinc-700">
                        Screenshot Evidence (PNG, JPG, WebP · up to 5 MB each · Multiple allowed) *
                      </label>
                      <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-stone-300 bg-[#FAF9F7] hover:border-[#6D28D9] cursor-pointer transition-colors">
                        <UploadCloud className="w-6 h-6 text-[#6D28D9] mb-1.5" />
                        <span className="text-xs font-semibold text-zinc-800">
                          Click to upload multiple screenshots
                        </span>
                        <span className="text-[11px] text-zinc-500 mt-0.5">
                          Select one or multiple image files with preview
                        </span>
                        <input
                          type="file"
                          multiple
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleFilesSelected}
                          className="hidden"
                        />
                      </label>

                      {screenshots.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                          {screenshots.map((item, idx) => (
                            <div
                              key={idx}
                              className="relative rounded-xl overflow-hidden border border-stone-200 bg-stone-50 aspect-video"
                            >
                              <img
                                src={item.previewUrl}
                                alt={item.file.name}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => handleRemoveScreenshot(idx)}
                                title="Remove screenshot"
                                className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white hover:bg-rose-600 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                              <div className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] px-2 py-1 truncate">
                                {item.file.name}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                      >
                        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        <span>{submitting ? "Submitting..." : "Submit Completed Task"}</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs text-zinc-700 flex items-start gap-2.5">
                    {active_task.status === "approved" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold text-zinc-900">
                        {active_task.status === "approved"
                          ? "Day Approved"
                          : "Submission Locked During Review"}
                      </p>
                      <p className="mt-0.5 text-zinc-600">
                        {active_task.status === "approved"
                          ? "Great work! The next project day unlocks once the administrator enables it for you."
                          : "Editing is locked after submission unless the administrator requests corrections or reopens this task."}
                      </p>
                    </div>
                  </div>
                )}

                {/* Previous Submissions for this Day */}
                {active_task.submissions.length > 0 && (
                  <div className="pt-4 border-t border-stone-200 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      Submission History ({active_task.submissions.length})
                    </h4>
                    <div className="space-y-3">
                      {active_task.submissions.map((sub) => (
                        <div key={sub.id} className="p-4 rounded-xl bg-[#FAF9F7] border border-stone-200 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-zinc-500">
                              Submitted {new Date(sub.submitted_at).toLocaleString()}
                            </span>
                            <div className="flex items-center gap-2">
                              {sub.points_awarded > 0 && (
                                <span className="text-[11px] font-bold text-emerald-700">
                                  +{sub.points_awarded} pts
                                </span>
                              )}
                              <StatusPill status={sub.status} />
                            </div>
                          </div>
                          <p className="text-xs text-zinc-800 whitespace-pre-line">{sub.work_summary}</p>
                          {sub.reference_urls && sub.reference_urls.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {sub.reference_urls.map((url, idx) => (
                                <a
                                  key={idx}
                                  href={url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6D28D9] hover:underline"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span className="truncate max-w-xs">{url}</span>
                                </a>
                              ))}
                            </div>
                          )}
                          {sub.attachments && sub.attachments.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                              {sub.attachments.map((att) => (
                                <button
                                  key={att.id}
                                  type="button"
                                  onClick={() => setPreviewImg(att.file_url)}
                                  className="rounded-lg overflow-hidden border border-stone-200 aspect-video bg-white cursor-pointer"
                                >
                                  <img
                                    src={att.file_url}
                                    alt={att.filename || "Screenshot"}
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Coming Days Schedule (Session Locked by Admin) */}
              {timeline.some((t) => !t.is_unlocked) && (
                <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-intern-serif text-base font-bold text-zinc-900">
                        Coming Days Tasks ({timeline.filter((t) => !t.is_unlocked).length})
                      </h3>
                      <p className="text-xs text-zinc-500">
                        Upcoming project schedule preview. Detailed instructions and submission open only after admin unlocks each session.
                      </p>
                    </div>
                  </div>
                  <div className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-[#FAF9F7]">
                    {timeline
                      .filter((t) => !t.is_unlocked)
                      .map((upcoming) => (
                        <div
                          key={upcoming.task_id}
                          className="px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="px-2 py-0.5 rounded bg-stone-200 text-zinc-800 text-[11px] font-bold font-intern-mono shrink-0">
                              Day {String(upcoming.day_number).padStart(2, "0")}
                            </span>
                            <span className="text-xs font-semibold text-zinc-800 truncate">
                              {upcoming.title}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-stone-100 border border-stone-200 text-[11px] font-semibold text-stone-600 shrink-0">
                            <Lock className="w-3 h-3" />
                            Session Locked
                          </span>
                        </div>
                      ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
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
              className="absolute -top-10 right-0 text-white hover:text-stone-300 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img src={previewImg} alt="Screenshot Preview" className="w-full max-h-[82vh] object-contain rounded-xl bg-white" />
          </div>
        </div>
      )}
    </div>
  );
}

export default function InternProjectWorkspacePage() {
  return (
    <InternShell requiredRole="student">
      {() => <ProjectWorkspaceContent />}
    </InternShell>
  );
}
