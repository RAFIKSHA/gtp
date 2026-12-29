"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FolderKanban,
  Loader2,
  Send,
  Upload,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { ProjectDailyWorkspace } from "@/components/intern/ProjectDailyWorkspace";
import { internApiFetch } from "@/lib/intern/api";
import type { InternDailyTaskItem, StudentProjectSummary } from "@/types/internship";

function DailyTasksContent() {
  const [projects, setProjects] = useState<StudentProjectSummary[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>("");
  const [tasks, setTasks] = useState<InternDailyTaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    try {
      const [projRes, taskRes] = await Promise.all([
        internApiFetch<{ projects: StudentProjectSummary[] }>("/student/projects").catch(() => ({
          projects: [],
        })),
        internApiFetch<{ tasks: InternDailyTaskItem[] }>("/student/tasks"),
      ]);
      const loadedProjects = projRes.projects || [];
      setProjects(loadedProjects);
      setSelectedAssignmentId((prev) => {
        if (prev && loadedProjects.some((p) => p.assignment_id === prev)) return prev;
        return loadedProjects[0]?.assignment_id || "";
      });
      setTasks(taskRes.tasks);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load daily tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleSubmitTask = async (e: React.FormEvent, taskId: string) => {
    e.preventDefault();
    if (!file || !notes.trim()) {
      setFeedbackBanner("Please attach a screenshot and enter completion notes.");
      return;
    }

    setSubmitting(true);
    setFeedbackBanner(null);
    try {
      const fd = new FormData();
      fd.append("screenshot", file);
      fd.append("notes", notes.trim());
      await internApiFetch(`/student/tasks/${taskId}/submit`, {
        method: "POST",
        body: fd,
      });
      setActiveTaskId(null);
      setFile(null);
      setNotes("");
      await loadTasks();
    } catch (err) {
      setFeedbackBanner(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center gap-2 text-sm text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#1E56E8]" />
        <span>Loading daily tasks...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Primary Project-Based Daily Task Workspace */}
      {projects.length > 0 && selectedAssignmentId && (
        <div className="space-y-4">
          {projects.length > 1 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 px-2">
                <FolderKanban className="w-4 h-4 text-[#1E56E8]" />
                <span>Projects:</span>
              </span>
              {projects.map((proj) => {
                const active = proj.assignment_id === selectedAssignmentId;
                return (
                  <button
                    key={proj.assignment_id}
                    type="button"
                    onClick={() => setSelectedAssignmentId(proj.assignment_id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1E56E8] text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {proj.project_name} ({proj.completed_days}/{proj.total_days})
                  </button>
                );
              })}
            </div>
          )}

          <ProjectDailyWorkspace assignmentId={selectedAssignmentId} />
        </div>
      )}

      {/* Standalone Daily Assignments (if any, or empty state when neither projects nor tasks exist) */}
      {(tasks.length > 0 || projects.length === 0) && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
              Daily Assignments
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              {projects.length > 0 ? "Additional Daily Tasks" : "Daily Tasks & Submissions"}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Complete assigned daily tasks in your local environment and upload screenshot proof for administrator verification.
            </p>
          </div>

          {tasks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No active daily tasks are assigned right now.
            </div>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => {
            const canSubmit = task.status === "not_submitted" || task.status === "rejected";
            const isFormOpen = activeTaskId === task.id;

            return (
              <div
                key={task.id}
                className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">{task.title}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Points Reward: <strong>+{task.points_reward} pts</strong>
                      {task.due_date ? ` · Due: ${task.due_date}` : ""}
                    </p>
                  </div>

                  {task.status === "approved" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approved (+{task.latest_submission?.points_awarded || task.points_reward} pts)
                    </span>
                  )}
                  {task.status === "pending" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-700">
                      <Clock className="w-3.5 h-3.5" />
                      Pending Admin Review
                    </span>
                  )}
                  {task.status === "rejected" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Rejected · Resubmit
                    </span>
                  )}
                  {task.status === "not_submitted" && (
                    <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-600">
                      Assigned
                    </span>
                  )}
                </div>

                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {task.instructions}
                </div>

                {task.latest_submission && (
                  <div className="p-4 rounded-lg border border-slate-200 bg-white space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800">
                        Latest Submission ({task.latest_submission.status})
                      </span>
                      <span className="text-slate-500">
                        {new Date(task.latest_submission.submitted_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-slate-600">{task.latest_submission.notes}</p>
                    {task.latest_submission.admin_feedback && (
                      <div className="p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-700">
                        <strong>Admin Feedback:</strong> {task.latest_submission.admin_feedback}
                      </div>
                    )}
                    <a
                      href={task.latest_submission.screenshot_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block"
                    >
                      <img
                        src={task.latest_submission.screenshot_url}
                        alt="Task evidence"
                        className="max-h-40 rounded border border-slate-200 object-contain"
                      />
                    </a>
                  </div>
                )}

                {canSubmit && !isFormOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTaskId(task.id);
                      setFile(null);
                      setNotes("");
                      setFeedbackBanner(null);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {task.status === "rejected"
                        ? "Resubmit Screenshot"
                        : "Upload Screenshot & Submit"}
                    </span>
                  </button>
                )}

                {isFormOpen && (
                  <form
                    onSubmit={(e) => handleSubmitTask(e, task.id)}
                    className="p-4 rounded-xl border border-violet-200 bg-violet-50/40 space-y-3"
                  >
                    {feedbackBanner && (
                      <div className="p-2.5 rounded bg-red-50 border border-red-200 text-xs text-red-700">
                        {feedbackBanner}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Screenshot Evidence (PNG, JPG, WebP)
                      </label>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        required
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="text-xs text-slate-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Completion Notes
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Describe what you completed..."
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0F3D3E]/20"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {submitting ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        <span>Submit Task</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTaskId(null)}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  )}
</div>
  );
}

export default function InternTasksPage() {
  return (
    <InternShell requiredRole="student" fullBleed>
      {() => (
        <div className="min-h-[calc(100vh-3.5rem)] bg-[#F4F7FB] py-6 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto">
            <DailyTasksContent />
          </div>
        </div>
      )}
    </InternShell>
  );
}
