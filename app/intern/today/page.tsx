"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  Clock,
  Code2,
  ExternalLink,
  FolderKanban,
  Loader2,
  Send,
  Share2,
  ShieldCheck,
  Square,
  UploadCloud,
  X,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { internApiFetch } from "@/lib/intern/api";
import type {
  CodingProblemItem,
  DailyScheduleDayItem,
  DailyWorkSubmissionItem,
  LinkedInActivitySubmissionItem,
  StudentProblemProgressItem,
} from "@/types/internship";

interface TodayResponse {
  current_day: number;
  viewing_day: number;
  start_date: string | null;
  duration_days: number;
  available_days: Array<{ day_number: number; title: string; scheduled_date: string | null }>;
  schedule: DailyScheduleDayItem | null;
  fallback_problems: StudentProblemProgressItem[];
  daily_submissions: DailyWorkSubmissionItem[];
  linkedin_submissions: LinkedInActivitySubmissionItem[];
}

function TodayTasksContent() {
  const [data, setData] = useState<TodayResponse | null>(null);
  const [upcomingDays, setUpcomingDays] = useState<DailyScheduleDayItem[]>([]);
  const [viewMode, setViewMode] = useState<"today" | "upcoming">("today");
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Problem viewer modal
  const [openProblem, setOpenProblem] = useState<CodingProblemItem | null>(null);

  // LinkedIn inline form
  const [liSummary, setLiSummary] = useState("");
  const [liUrl, setLiUrl] = useState("");

  // Daily submission inline drawer state
  const [showDailySubmit, setShowDailySubmit] = useState(false);
  const [dailySummary, setDailySummary] = useState("");
  const [dailyProjectSummary, setDailyProjectSummary] = useState("");
  const [dailyLinkedinUrl, setDailyLinkedinUrl] = useState("");
  const [dailyRemarks, setDailyRemarks] = useState("");
  const [dailyFile, setDailyFile] = useState<File | null>(null);
  const [dailyPreview, setDailyPreview] = useState<string | null>(null);

  const loadToday = useCallback(async (dayNum?: number | null) => {
    setLoading(true);
    try {
      const q = dayNum ? `?day=${dayNum}` : "";
      const [res, upRes] = await Promise.all([
        internApiFetch<TodayResponse>(`/student/today${q}`),
        internApiFetch<{ current_day: number; upcoming_days: DailyScheduleDayItem[] }>("/student/upcoming").catch(
          () => ({ current_day: 1, upcoming_days: [] })
        ),
      ]);
      setData(res);
      setUpcomingDays(upRes.upcoming_days || []);
      setSelectedDay(res.viewing_day);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load today's tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadToday(null);
  }, [loadToday]);

  const handleToggleProblemSolved = async (progressId: string | null, nextState: boolean) => {
    if (!progressId) return;
    setBusyKey(`prob-${progressId}`);
    try {
      await internApiFetch(`/student/coding-problems/${progressId}/toggle-solved`, {
        method: "POST",
        body: JSON.stringify({ is_self_solved: nextState }),
      });
      await loadToday(selectedDay);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update problem status.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleMarkLearningComplete = async (moduleId: string, currentlyCompleted: boolean) => {
    setBusyKey(`learn-${moduleId}`);
    try {
      await internApiFetch(`/student/my-learning/${moduleId}/complete`, {
        method: "POST",
        body: JSON.stringify({ learning_completed: !currentlyCompleted }),
      });
      await loadToday(selectedDay);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update module completion.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleSubmitLinkedin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || !liSummary.trim() || !liUrl.trim()) return;
    setBusyKey("li-submit");
    setErrorMsg(null);
    try {
      await internApiFetch("/student/linkedin", {
        method: "POST",
        body: JSON.stringify({
          day_number: data.viewing_day,
          learning_summary: liSummary.trim(),
          post_url: liUrl.trim(),
        }),
      });
      setLiSummary("");
      setLiUrl("");
      setSuccessMsg("LinkedIn learning activity submitted for admin review.");
      await loadToday(data.viewing_day);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "LinkedIn submission failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleSubmitDailyWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || !dailySummary.trim() || !dailyFile) {
      setErrorMsg("Please enter today's learning summary and upload a screenshot.");
      return;
    }
    setBusyKey("daily-submit");
    setErrorMsg(null);

    const problemsList = data.schedule?.coding_problems || [];
    const solvedCount = problemsList.length
      ? problemsList.filter((p) => p.is_self_solved).length
      : data.fallback_problems.filter((p) => p.is_self_solved).length;
    const assignedCount = problemsList.length || data.fallback_problems.length;

    try {
      const fd = new FormData();
      fd.append("day_number", String(data.viewing_day));
      fd.append("learning_summary", dailySummary.trim());
      fd.append("problems_solved_count", String(solvedCount));
      fd.append("problems_assigned_count", String(assignedCount));
      fd.append("project_work_summary", dailyProjectSummary.trim());
      fd.append("linkedin_url", dailyLinkedinUrl.trim());
      fd.append("additional_remarks", dailyRemarks.trim());
      fd.append("screenshot", dailyFile);

      await internApiFetch("/student/daily-submissions", {
        method: "POST",
        body: fd,
      });
      setShowDailySubmit(false);
      setDailySummary("");
      setDailyProjectSummary("");
      setDailyRemarks("");
      setDailyFile(null);
      setDailyPreview(null);
      setSuccessMsg(`Day ${String(data.viewing_day).padStart(2, "0")} work submitted for admin review!`);
      await loadToday(data.viewing_day);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Daily submission failed.");
    } finally {
      setBusyKey(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
        <span>Loading Today&apos;s Tasks...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 rounded-2xl bg-white border border-rose-200 text-sm text-rose-700">
        {errorMsg || "Unable to load today's internship schedule."}
      </div>
    );
  }

  const sched = data.schedule;
  const scheduledProblems = sched?.coding_problems || [];
  const problemsToDisplay = scheduledProblems.length
    ? scheduledProblems.map((p) => ({
        progressId: p.progress_id,
        isSelfSolved: p.is_self_solved,
        isAdminVerified: p.is_admin_verified,
        problem: p as CodingProblemItem,
      }))
    : data.fallback_problems.map((fp) => ({
        progressId: fp.id,
        isSelfSolved: fp.is_self_solved,
        isAdminVerified: fp.is_admin_verified,
        problem: fp.problem_detail,
      }));

  const blockingDailySub = data.daily_submissions.find((s) =>
    ["pending_review", "under_review", "approved"].includes(s.status)
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            <CalendarDays className="w-4 h-4" />
            <span>
              Day {String(data.viewing_day).padStart(2, "0")} — Daily Learning
            </span>
            {sched?.scheduled_date && <span className="text-slate-500">· {sched.scheduled_date}</span>}
          </div>
          <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {sched?.title || `Internship Day ${String(data.viewing_day).padStart(2, "0")}`}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {(sched?.start_time || sched?.end_time || sched?.learning_duration_minutes) && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-violet-50 border border-violet-200 text-xs font-bold text-[#6D28D9]">
                <Clock className="w-3.5 h-3.5" />
                {sched.start_time && sched.end_time
                  ? `${sched.start_time} – ${sched.end_time}`
                  : "Flexible Slot"}
                {" · "}
                {sched.learning_duration_minutes || 120} mins
                {sched.timing_note ? ` (${sched.timing_note})` : ""}
              </span>
            )}
            {sched?.syllabus_subject && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                <BookOpen className="w-3.5 h-3.5" />
                {sched.syllabus_subject.title}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {data.available_days.length > 0 && (
            <select
              value={data.viewing_day}
              onChange={(e) => {
                setViewMode("today");
                loadToday(Number(e.target.value));
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              {data.available_days.map((d) => (
                <option key={d.day_number} value={d.day_number}>
                  Day {String(d.day_number).padStart(2, "0")} — {d.title}
                </option>
              ))}
            </select>
          )}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setViewMode("today")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === "today" ? "bg-[#6D28D9] text-white" : "text-slate-700"
              }`}
            >
              Today&apos;s Learning
            </button>
            <button
              type="button"
              onClick={() => setViewMode("upcoming")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === "upcoming" ? "bg-[#6D28D9] text-white" : "text-slate-700"
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Upcoming ({upcomingDays.length})</span>
            </button>
          </div>
        </div>
      </section>

      {viewMode === "upcoming" ? (
        <section className="space-y-3">
          {upcomingDays.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No upcoming days scheduled after Day {String(data.current_day).padStart(2, "0")} yet.
            </div>
          ) : (
            upcomingDays.map((ud) => (
              <div key={ud.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#12131A] text-white font-intern-mono text-xs font-bold">
                      DAY {String(ud.day_number).padStart(2, "0")}
                    </span>
                    {ud.scheduled_date && <span className="text-xs font-semibold text-slate-500">{ud.scheduled_date}</span>}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-violet-50 border border-violet-200 text-xs font-semibold text-[#6D28D9]">
                      <Clock className="w-3 h-3" />
                      {ud.start_time && ud.end_time ? `${ud.start_time} – ${ud.end_time}` : "Scheduled"} · {ud.learning_duration_minutes || 120} mins
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{ud.title}</h3>
                  {ud.syllabus_subject && (
                    <p className="text-xs text-slate-600">
                      <strong>Subject:</strong> {ud.syllabus_subject.title}
                      {ud.syllabus_chapters.length > 0 && ` — ${ud.syllabus_chapters.map((c) => c.title).join(", ")}`}
                    </p>
                  )}
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold shrink-0">
                  Unlocks on Day {String(ud.day_number).padStart(2, "0")}
                </span>
              </div>
            ))
          )}
        </section>
      ) : (
        <>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex justify-between">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="font-bold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex justify-between">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg(null)} className="font-bold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* TASK 01: LEARNING (CONNECTED TO SYLLABUS SUBJECTS) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#12131A] text-white font-intern-mono text-[11px] font-bold">
              TASK 01
            </span>
            <h2 className="font-intern-serif text-lg font-bold text-slate-900">
              Syllabus Learning
            </h2>
          </div>
          <Link href="/intern/learning" className="text-xs font-semibold text-[#6D28D9] hover:underline">
            Open Full Syllabus →
          </Link>
        </div>

        {!sched ||
        (sched.syllabus_chapters.length === 0 &&
          !sched.syllabus_subject &&
          sched.learning_modules.length === 0 &&
          !sched.linked_practice_chapter) ? (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              No specific syllabus module scheduled for Day {data.viewing_day}. Continue studying your subjects in the Learning tab.
            </p>
            <Link
              href="/intern/learning"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Go to Learning Syllabus</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {sched.syllabus_chapters.map((ch) => (
              <div
                key={ch.id}
                className="p-4 rounded-xl bg-violet-50/50 border border-violet-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#6D28D9]" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                      {ch.module_title}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{ch.title}</h3>
                  {ch.summary && <p className="text-xs text-slate-600">{ch.summary}</p>}
                  <p className="text-[11px] font-semibold text-slate-500">
                    Progress: {ch.completed_steps}/{ch.total_steps} steps approved
                  </p>
                </div>
                <Link
                  href={`/intern/learning?module=${ch.module_id}&chapter=${ch.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold shrink-0"
                >
                  <span>Start Lesson</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}

            {sched.syllabus_chapters.length === 0 && sched.syllabus_subject && (
              <div className="p-4 rounded-xl bg-violet-50/50 border border-violet-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#EA580C]">
                    <BookOpen className="w-4 h-4 text-[#6D28D9]" />
                    <span>Scheduled Subject</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{sched.syllabus_subject.title}</h3>
                </div>
                <Link
                  href={`/intern/learning?module=${sched.syllabus_subject.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold shrink-0"
                >
                  <span>Open Subject</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {sched.learning_modules.map((lm) => {
              const practiceHref = lm.linked_practice_module
                ? `/intern/learning?module=${lm.linked_practice_module}`
                : "/intern/learning";
              const isDone = Boolean(lm.progress?.learning_completed);
              return (
                <div key={lm.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#6D28D9]" />
                      <h3 className="text-sm font-bold text-slate-900">{lm.title}</h3>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          isDone ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {isDone ? "Completed" : "In Progress"}
                      </span>
                    </div>
                    {lm.description && <p className="text-xs text-slate-600">{lm.description}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMarkLearningComplete(lm.id, isDone)}
                      disabled={busyKey === `learn-${lm.id}`}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        isDone
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "bg-white border-slate-300 text-slate-800 hover:bg-slate-100"
                      }`}
                    >
                      {isDone ? "Completed ✓" : "Mark Completed"}
                    </button>
                    <Link
                      href={practiceHref}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold"
                    >
                      <span>Open in Learning</span>
                    </Link>
                  </div>
                </div>
              );
            })}

            {sched.linked_practice_chapter && sched.syllabus_chapters.length === 0 && (
              <div className="p-4 rounded-xl bg-violet-50/50 border border-violet-200 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="font-bold text-slate-900">Scheduled Chapter: </span>
                  {sched.linked_practice_chapter.module_title} — {sched.linked_practice_chapter.title}
                </div>
                <Link
                  href={`/intern/learning?module=${sched.linked_practice_chapter.module_id}&chapter=${sched.linked_practice_chapter.id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold shrink-0"
                >
                  <span>Open in Learning</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        )}
      </section>

      {/* TASK 02: DAILY CODING PROBLEMS */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#12131A] text-white font-intern-mono text-[11px] font-bold">
              TASK 02
            </span>
            <h2 className="font-intern-serif text-lg font-bold text-slate-900">Daily Coding Problems</h2>
          </div>
          <Link href="/intern/problems" className="text-xs font-semibold text-[#6D28D9] hover:underline">
            All Coding Problems →
          </Link>
        </div>

        {problemsToDisplay.length === 0 ? (
          <p className="text-xs text-slate-500">No coding problems assigned for Day {data.viewing_day}.</p>
        ) : (
          <div className="space-y-2.5">
            {problemsToDisplay.map((row, idx) => (
              <div
                key={row.problem.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    disabled={!row.progressId || busyKey === `prob-${row.progressId}`}
                    onClick={() => handleToggleProblemSolved(row.progressId, !row.isSelfSolved)}
                    className="mt-0.5 text-[#6D28D9] cursor-pointer disabled:opacity-40"
                    title="Mark as Solved"
                  >
                    {row.isSelfSolved ? (
                      <CheckSquare className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400" />
                    )}
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {idx + 1}. {row.problem.title}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold capitalize">
                        {row.problem.difficulty_level}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] text-slate-600">
                        {row.problem.topic}
                      </span>
                      {row.isAdminVerified && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                          <ShieldCheck className="w-3 h-3" /> Admin Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleProblemSolved(row.progressId, !row.isSelfSolved)}
                    disabled={!row.progressId}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      row.isSelfSolved
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-white border-slate-200 text-slate-700"
                    }`}
                  >
                    {row.isSelfSolved ? "Solved ✓" : "Mark Solved"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenProblem(row.problem)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Open Problem</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* TASK 03: PROJECT DEVELOPMENT */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#12131A] text-white font-intern-mono text-[11px] font-bold">
              TASK 03
            </span>
            <h2 className="font-intern-serif text-lg font-bold text-slate-900">Project Development</h2>
          </div>
          <Link href="/intern/tasks" className="text-xs font-semibold text-[#6D28D9] hover:underline">
            All My Projects →
          </Link>
        </div>

        {!sched?.project ? (
          <p className="text-xs text-slate-500">No project milestone scheduled for Day {data.viewing_day}. Check &ldquo;My Projects&rdquo; for your active project.</p>
        ) : (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-[#EA580C]" />
                <h3 className="text-sm font-bold text-slate-900">{sched.project.project_name}</h3>
              </div>
              {sched.project.task && (
                <p className="text-xs font-semibold text-[#6D28D9]">
                  Milestone (Day {String(sched.project.task.day_number).padStart(2, "0")}): {sched.project.task.title}
                  {!sched.project.task.is_unlocked && " (Locked by Admin)"}
                </p>
              )}
              {sched.project.project_description && (
                <p className="text-xs text-slate-600">{sched.project.project_description}</p>
              )}
            </div>
            <Link
              href={`/intern/projects/${sched.project.assignment_id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold shrink-0"
            >
              <span>Open Project Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </section>

      {/* TASK 04: LINKEDIN LEARNING ACTIVITY */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#12131A] text-white font-intern-mono text-[11px] font-bold">
              TASK 04
            </span>
            <h2 className="font-intern-serif text-lg font-bold text-slate-900">LinkedIn Learning Activity</h2>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                sched?.linkedin_required
                  ? "bg-amber-50 border border-amber-200 text-amber-800"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {sched?.linkedin_required ? "Mandatory Today" : "Optional"}
            </span>
          </div>
          <Link href="/intern/submissions" className="text-xs font-semibold text-[#6D28D9] hover:underline">
            LinkedIn History →
          </Link>
        </div>

        <p className="text-xs text-slate-600">
          {sched?.linkedin_prompt || "Share today's learning takeaway publicly on LinkedIn and attach the post URL."}
        </p>

        {data.linkedin_submissions.length > 0 && (
          <div className="space-y-2">
            {data.linkedin_submissions.map((li) => (
              <div key={li.id} className="p-3 rounded-xl bg-blue-50/50 border border-blue-200 flex items-center justify-between text-xs">
                <div className="truncate max-w-xl">
                  <span className="font-semibold text-slate-900">{li.learning_summary}</span>
                  <a href={li.post_url} target="_blank" rel="noreferrer" className="ml-2 text-blue-700 hover:underline inline-flex items-center gap-1">
                    <ExternalLink className="w-3 h-3" /> Post
                  </a>
                </div>
                <span className="px-2 py-0.5 rounded bg-white border border-blue-200 font-semibold capitalize">
                  {li.status.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmitLinkedin} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={liSummary}
            onChange={(e) => setLiSummary(e.target.value)}
            placeholder="What did you learn today?"
            className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <input
            type="url"
            required
            value={liUrl}
            onChange={(e) => setLiUrl(e.target.value)}
            placeholder="https://www.linkedin.com/posts/..."
            className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <button
            type="submit"
            disabled={busyKey === "li-submit"}
            className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E56E8] text-white text-xs font-semibold cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Submit LinkedIn Activity</span>
          </button>
        </form>
      </section>

      {/* TASK 05: DAILY SUBMISSION */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-[#12131A] text-white font-intern-mono text-[11px] font-bold">
              TASK 05
            </span>
            <h2 className="font-intern-serif text-lg font-bold text-slate-900">End-of-Day Work Submission</h2>
          </div>

          {!blockingDailySub && (
            <button
              type="button"
              onClick={() => setShowDailySubmit((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{showDailySubmit ? "Hide Submission Form" : "Submit Today's Work"}</span>
            </button>
          )}
        </div>

        {blockingDailySub && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                Day {String(data.viewing_day).padStart(2, "0")} daily work submitted (Status:{" "}
                <strong className="capitalize">{blockingDailySub.status.replace("_", " ")}</strong>).
              </span>
            </div>
            <Link href="/intern/submissions" className="font-bold underline">
              View Details →
            </Link>
          </div>
        )}

        {showDailySubmit && !blockingDailySub && (
          <form onSubmit={handleSubmitDailyWork} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <textarea
              rows={3}
              required
              value={dailySummary}
              onChange={(e) => setDailySummary(e.target.value)}
              placeholder="Today's learning & coding work summary *"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={dailyProjectSummary}
                onChange={(e) => setDailyProjectSummary(e.target.value)}
                placeholder="Project work summary (optional)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              />
              <input
                type="url"
                value={dailyLinkedinUrl}
                onChange={(e) => setDailyLinkedinUrl(e.target.value)}
                placeholder="LinkedIn post URL (optional unless mandatory)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                required
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setDailyFile(f);
                  setDailyPreview(f ? URL.createObjectURL(f) : null);
                }}
                className="text-xs"
              />
              {dailyPreview && (
                <img src={dailyPreview} alt="Preview" className="h-16 rounded border border-slate-200 object-cover" />
              )}
            </div>
            <input
              type="text"
              value={dailyRemarks}
              onChange={(e) => setDailyRemarks(e.target.value)}
              placeholder="Additional remarks (optional)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            />
            <button
              type="submit"
              disabled={busyKey === "daily-submit"}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{busyKey === "daily-submit" ? "Submitting..." : "Submit Daily Work"}</span>
            </button>
          </form>
        )}
      </section>
      </>
      )}

      {/* PROBLEM VIEWER MODAL */}
      {openProblem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex gap-2 text-[11px] font-semibold">
                  <span className="px-2 py-0.5 rounded bg-[#12131A] text-white">{openProblem.language}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 capitalize">
                    {openProblem.difficulty_level}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1">{openProblem.title}</h3>
              </div>
              <button type="button" onClick={() => setOpenProblem(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 whitespace-pre-line">
              {openProblem.problem_statement}
            </div>
            {(openProblem.sample_input || openProblem.sample_output) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-intern-mono">
                  <div className="font-bold text-slate-500 mb-1">Sample Input</div>
                  <pre className="whitespace-pre-wrap">{openProblem.sample_input || "—"}</pre>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-intern-mono">
                  <div className="font-bold text-slate-500 mb-1">Sample Output</div>
                  <pre className="whitespace-pre-wrap">{openProblem.sample_output || "—"}</pre>
                </div>
              </div>
            )}
            {openProblem.explanation && (
              <div className="text-xs text-slate-700">
                <strong>Explanation:</strong> {openProblem.explanation}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function InternTodayPage() {
  return (
    <InternShell requiredRole="student">
      {() => <TodayTasksContent />}
    </InternShell>
  );
}
