"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Code2,
  FolderKanban,
  Layers,
  Loader2,
  Lock,
  Terminal,
  Trophy,
  UploadCloud,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { internApiFetch } from "@/lib/intern/api";
import type {
  DailyScheduleDayItem,
  InternStudentDashboardResponse,
  ProjectTaskStatus,
  StudentPerformanceStats,
  StudentProjectSummary,
  StudentStackAssignmentItem,
} from "@/types/internship";

const PROJECT_STATUS_META: Record<ProjectTaskStatus, { label: string; cls: string }> = {
  locked: { label: "Locked", cls: "bg-stone-100 text-stone-600 border-stone-200" },
  unlocked: { label: "Unlocked", cls: "bg-violet-50 text-[#6D28D9] border-violet-200" },
  in_progress: { label: "In Progress", cls: "bg-blue-50 text-blue-700 border-blue-200" },
  submitted: { label: "Submitted", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  under_review: { label: "Under Review", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  changes_requested: { label: "Changes Requested", cls: "bg-orange-50 text-orange-800 border-orange-200" },
  rejected: { label: "Rejected", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  approved: { label: "Approved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

function StatusBadge({ status }: { status: string }) {
  if (status === "approved" || status === "awarded") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3" />
        Approved
      </span>
    );
  }
  if (status === "pending") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        <Clock className="w-3 h-3" />
        Pending Review
      </span>
    );
  }
  if (status === "rejected" || status === "deducted") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
        <AlertCircle className="w-3 h-3" />
        {status === "deducted" ? "Deducted" : "Needs Revision"}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
      Not Submitted
    </span>
  );
}

function StudentDashboardContent() {
  const [data, setData] = useState<InternStudentDashboardResponse | null>(null);
  const [projects, setProjects] = useState<StudentProjectSummary[]>([]);
  const [lmsData, setLmsData] = useState<{
    stack_assignment: StudentStackAssignmentItem | null;
    performance: StudentPerformanceStats;
    today_schedule: DailyScheduleDayItem | null;
    upcoming_preview: DailyScheduleDayItem[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      internApiFetch<InternStudentDashboardResponse>("/student/dashboard"),
      internApiFetch<{ projects: StudentProjectSummary[] }>("/student/projects").catch(() => ({
        projects: [],
      })),
      internApiFetch<{
        stack_assignment: StudentStackAssignmentItem | null;
        performance: StudentPerformanceStats;
        today_schedule: DailyScheduleDayItem | null;
        upcoming_preview: DailyScheduleDayItem[];
      }>("/student/lms/dashboard").catch(() => null),
    ])
      .then(([dashRes, projRes, lmsRes]) => {
        if (!cancelled) {
          setData(dashRes);
          setProjects(projRes.projects || []);
          setLmsData(lmsRes);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-zinc-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
        <span>Loading your internship workspace...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 rounded-xl border border-red-200 bg-white text-sm text-red-700">
        {error || "Unable to load student dashboard."}
      </div>
    );
  }

  const { intern, metrics, modules, daily_tasks, recent_activity } = data;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="px-2.5 py-0.5 rounded-full bg-violet-50 text-[#6D28D9] border border-violet-200">
              {intern.track}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-zinc-700 border border-stone-200">
              {intern.batch}
            </span>
          </div>
          <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-zinc-900 mt-2.5">
            Welcome back, {intern.full_name}
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Complete each practical module step in the Practice Lab, VS Code, or Google Colab, upload screenshot proof, and unlock the next stage after administrator approval.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/intern/today"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <CalendarDays className="w-4 h-4" />
            <span>
              Today&apos;s Tasks
              {lmsData?.performance ? ` (Day ${lmsData.performance.current_day})` : ""}
            </span>
          </Link>
          <Link
            href="/intern/submissions"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-zinc-800 transition-colors"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Submit Work</span>
          </Link>
          <Link
            href="/intern/practice"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <Terminal className="w-4 h-4" />
            <span>Practice Portal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Personalized Stack & LMS Progress Strip */}
      {lmsData && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/intern/today"
            className="bg-white rounded-xl border border-stone-200 p-4 hover:border-[#6D28D9] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span>Current Day</span>
              <CalendarDays className="w-4 h-4 text-[#EA580C]" />
            </div>
            <p className="text-xl font-bold text-zinc-900 mt-1.5">
              Day {lmsData.performance.current_day} / {lmsData.performance.duration_days}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
              {lmsData.stack_assignment?.stack_name || intern.track}
            </p>
          </Link>

          <Link
            href="/intern/learning"
            className="bg-white rounded-xl border border-stone-200 p-4 hover:border-[#6D28D9] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span>My Learning</span>
              <BookOpen className="w-4 h-4 text-[#6D28D9]" />
            </div>
            <p className="text-xl font-bold text-zinc-900 mt-1.5">
              {lmsData.performance.learning.completed}/{lmsData.performance.learning.assigned}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">Modules completed</p>
          </Link>

          <Link
            href="/intern/problems"
            className="bg-white rounded-xl border border-stone-200 p-4 hover:border-[#6D28D9] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span>Coding Problems</span>
              <Code2 className="w-4 h-4 text-[#1E56E8]" />
            </div>
            <p className="text-xl font-bold text-zinc-900 mt-1.5">
              {lmsData.performance.coding.self_solved}/{lmsData.performance.coding.assigned}
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              {lmsData.performance.coding.admin_verified} verified by admin
            </p>
          </Link>

          <Link
            href="/intern/upcoming"
            className="bg-white rounded-xl border border-stone-200 p-4 hover:border-[#6D28D9] transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span>Upcoming Days</span>
              <CalendarClock className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xl font-bold text-zinc-900 mt-1.5">
              {lmsData.upcoming_preview.length} scheduled
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">View upcoming tasks →</p>
          </Link>
        </section>
      )}

      {/* Metrics Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>Total Points</span>
            <Award className="w-4 h-4 text-[#6D28D9]" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 mt-2">{metrics.total_points}</p>
          <p className="text-[11px] text-zinc-500 mt-1">Verified by admin</p>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>Current Rank</span>
            <Trophy className="w-4 h-4 text-[#EA580C]" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 mt-2">
            {metrics.current_rank ? `#${metrics.current_rank}` : "—"}
          </p>
          <p className="text-[11px] text-zinc-500 mt-1">
            Out of {metrics.total_interns} interns
          </p>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>Curriculum Progress</span>
            <Layers className="w-4 h-4 text-[#2563EB]" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 mt-2">{metrics.overall_progress}%</p>
          <p className="text-[11px] text-zinc-500 mt-1">
            {metrics.completed_steps} / {metrics.total_steps} steps approved
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Completed Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {metrics.completed_tasks}
            <span className="text-sm font-medium text-slate-400">/{metrics.total_tasks}</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Daily tasks approved</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Pending Submissions</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {metrics.pending_submissions}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Awaiting admin review</p>
        </div>
      </section>

      {/* Main Two-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: My Projects + My Modules + Daily Tasks */}
        <div className="lg:col-span-2 space-y-6">
          {/* My Projects */}
          <section className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-[#EA580C]" />
                <h2 className="font-intern-serif text-base font-bold text-zinc-900">
                  My Projects
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-zinc-500">
                {projects.length} {projects.length === 1 ? "project" : "projects"} assigned
              </span>
            </div>

            {projects.length === 0 ? (
              <div className="p-6 text-xs text-zinc-500">
                No daily project track assigned yet. When your mentor assigns a project, Day 01 unlocks here automatically.
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {projects.map((proj) => {
                  const statusMeta = proj.current_day
                    ? PROJECT_STATUS_META[proj.current_day.status] || PROJECT_STATUS_META.unlocked
                    : PROJECT_STATUS_META.locked;
                  return (
                    <div
                      key={proj.assignment_id}
                      className="p-5 flex flex-col gap-4 hover:bg-[#FAF9F7] transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-zinc-900">{proj.project_name}</h3>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${statusMeta.cls}`}>
                              {statusMeta.label}
                            </span>
                            {proj.project_status === "paused" && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-semibold">
                                Paused
                              </span>
                            )}
                          </div>
                          {proj.project_description && (
                            <p className="text-xs text-zinc-600 line-clamp-2">{proj.project_description}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-zinc-500">
                            {proj.assigned_date && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                Assigned {proj.assigned_date}
                              </span>
                            )}
                            <span>•</span>
                            <span>Duration: {proj.duration_days} Days</span>
                            {proj.current_day && (
                              <>
                                <span>•</span>
                                <span className="font-semibold text-zinc-800">
                                  Current: Day {String(proj.current_day.day_number).padStart(2, "0")} —{" "}
                                  {proj.current_day.title}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <Link
                          href={`/intern/projects/${proj.assignment_id}`}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold shrink-0 transition-colors"
                        >
                          <span>Open Project</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex-1 min-w-[160px] h-2 rounded-full bg-stone-200 overflow-hidden">
                          <div
                            className="h-full bg-[#6D28D9] rounded-full transition-all"
                            style={{ width: `${proj.progress_percentage}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-zinc-700">
                          {proj.completed_days}/{proj.total_days} days approved ({proj.progress_percentage}%)
                        </span>
                      </div>

                      {proj.upcoming_days && proj.upcoming_days.length > 0 && (
                        <div className="pt-2 border-t border-stone-200 space-y-1.5">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                            Coming Days Schedule ({proj.upcoming_days.length} Session Locked)
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {proj.upcoming_days.slice(0, 4).map((up) => (
                              <span
                                key={up.task_id}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 border border-stone-200 text-[11px] text-zinc-700"
                              >
                                <Lock className="w-3 h-3 text-stone-500 shrink-0" />
                                <span className="font-intern-mono font-bold">
                                  Day {String(up.day_number).padStart(2, "0")}
                                </span>
                                <span className="truncate max-w-[150px]">{up.title}</span>
                              </span>
                            ))}
                            {proj.upcoming_days.length > 4 && (
                              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-stone-50 border border-stone-200 text-[11px] font-semibold text-zinc-500">
                                +{proj.upcoming_days.length - 4} more days
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* My Modules */}
          <section className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#6D28D9]" />
                <h2 className="font-intern-serif text-base font-bold text-zinc-900">
                  My Curriculum Subjects
                </h2>
              </div>
              <Link
                href="/intern/practice"
                className="text-xs font-semibold text-[#6D28D9] hover:underline"
              >
                Open Practice Portal →
              </Link>
            </div>

            {modules.length === 0 ? (
              <div className="p-6 text-xs text-zinc-500">
                No modules published yet. Your administrator will publish modules soon.
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {modules.map((mod) => (
                  <div
                    key={mod.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF9F7] transition-colors"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-zinc-900">{mod.title}</h3>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 text-zinc-600">
                          {mod.chapters_count} modules · {mod.estimated_hours}h
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 line-clamp-2">{mod.description}</p>
                      <div className="pt-1 flex items-center gap-3">
                        <div className="flex-1 max-w-xs h-2 rounded-full bg-stone-200 overflow-hidden">
                          <div
                            className="h-full bg-[#6D28D9] rounded-full transition-all"
                            style={{ width: `${mod.progress_percentage}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-zinc-700">
                          {mod.completed_steps}/{mod.total_steps} steps ({mod.progress_percentage}%)
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/intern/practice?module=${mod.id}`}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold shrink-0 transition-colors"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Daily Tasks */}
          <section className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h2 className="font-intern-serif text-base font-bold text-zinc-900">
                Assigned Daily Tasks
              </h2>
              <Link
                href="/intern/tasks"
                className="text-xs font-semibold text-[#6D28D9] hover:underline"
              >
                Manage All Tasks →
              </Link>
            </div>

            {daily_tasks.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">
                No active daily tasks assigned to you right now.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {daily_tasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="p-5 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">{task.title}</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Reward: +{task.points_reward} pts
                          {task.due_date ? ` · Due: ${task.due_date}` : ""}
                        </p>
                      </div>
                      <StatusBadge status={task.status} />
                    </div>
                    <p className="text-xs text-slate-600 whitespace-pre-line line-clamp-3">
                      {task.instructions}
                    </p>
                    {task.latest_submission?.status === "rejected" &&
                      task.latest_submission.admin_feedback && (
                        <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                          <strong>Admin Feedback:</strong>{" "}
                          {task.latest_submission.admin_feedback}
                        </div>
                      )}
                    <div className="pt-1">
                      <Link
                        href={`/intern/tasks?task=${task.id}`}
                        className="text-xs font-semibold text-[#6D28D9] hover:underline"
                      >
                        {task.status === "approved"
                          ? "View Approved Submission →"
                          : task.status === "rejected"
                          ? "Resubmit Task Screenshot →"
                          : "Open & Submit Screenshot →"}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Recent Activity */}
        <section className="bg-white rounded-2xl border border-stone-200 overflow-hidden h-fit">
          <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
            <h2 className="font-intern-serif text-base font-bold text-zinc-900">
              Recent Activity
            </h2>
            <Link
              href="/intern/leaderboard"
              className="text-xs font-semibold text-[#6D28D9] hover:underline"
            >
              Points Ledger →
            </Link>
          </div>

          {recent_activity.length === 0 ? (
            <div className="p-6 text-xs text-slate-500">
              No submissions or point transactions yet. Start Step 1 in the Practice Portal!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recent_activity.map((item) => (
                <div key={item.id} className="p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 leading-snug">
                      {item.title}
                    </p>
                    <StatusBadge status={item.status} />
                  </div>
                  {item.feedback && (
                    <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded px-2 py-1">
                      {item.feedback}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                    {item.points !== 0 && (
                      <span
                        className={`font-semibold ${
                          item.points > 0 ? "text-emerald-700" : "text-red-700"
                        }`}
                      >
                        {item.points > 0 ? `+${item.points}` : item.points} pts
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function InternStudentDashboardPage() {
  return (
    <InternShell requiredRole="student">
      {() => <StudentDashboardContent />}
    </InternShell>
  );
}
