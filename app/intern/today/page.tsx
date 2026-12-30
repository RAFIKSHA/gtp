"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  Clock,
  Code2,
  ExternalLink,
  HelpCircle,
  Link2,
  Loader2,
  Play,
  Rocket,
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

function splitAccentTitle(raw: string): { lead: string; accent: string; tail: string } {
  const clean = raw.replace(/^SUBJECT\s+\d+:\s*/i, "").trim();
  const words = clean.split(/\s+/);
  if (words.length <= 1) return { lead: "", accent: clean, tail: "" };
  if (words.length === 2) return { lead: words[0], accent: words[1], tail: "" };
  const idx = Math.floor(words.length / 2);
  return {
    lead: words.slice(0, idx).join(" "),
    accent: words[idx],
    tail: words.slice(idx + 1).join(" "),
  };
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

  const [showProblemsDrawer, setShowProblemsDrawer] = useState(false);
  const [openProblem, setOpenProblem] = useState<CodingProblemItem | null>(null);

  // LinkedIn bar
  const [liSummary, setLiSummary] = useState("");
  const [liUrl, setLiUrl] = useState("");

  // End-of-day screenshot drawer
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
        internApiFetch<{ current_day: number; upcoming_days: DailyScheduleDayItem[] }>(
          "/student/upcoming"
        ).catch(() => ({ current_day: 1, upcoming_days: [] })),
      ]);
      setData(res);
      setUpcomingDays(upRes.upcoming_days || []);
      setSelectedDay(res.viewing_day);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load today's schedule.");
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
      setSuccessMsg("LinkedIn learning update submitted!");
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
      setSuccessMsg(`Day ${String(data.viewing_day).padStart(2, "0")} proof submitted!`);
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
        <span>Loading Daily Learning...</span>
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

  const primaryChapter = sched?.syllabus_chapters?.[0] || null;
  const primarySubject = sched?.syllabus_subject || null;
  const lessonHref = primaryChapter
    ? `/intern/learning?module=${primaryChapter.module_id}&chapter=${primaryChapter.id}`
    : primarySubject
    ? `/intern/learning?module=${primarySubject.id}`
    : sched?.linked_practice_chapter
    ? `/intern/learning?module=${sched.linked_practice_chapter.module_id}&chapter=${sched.linked_practice_chapter.id}`
    : "/intern/learning";

  const rawHeroHeading =
    sched?.title ||
    primaryChapter?.title ||
    primarySubject?.title ||
    `Internship Day ${String(data.viewing_day).padStart(2, "0")}`;
  const heroSplit = splitAccentTitle(rawHeroHeading);

  const heroSubtitle =
    primaryChapter?.summary ||
    (primarySubject ? `Scheduled topic in ${primarySubject.title}.` : "") ||
    "Study your scheduled syllabus lesson, solve today's coding problems, advance your project milestone, and share progress.";

  const timingLabel =
    sched?.start_time && sched?.end_time
      ? `${sched.start_time} – ${sched.end_time} · ${sched.learning_duration_minutes || 120} minutes`
      : `${sched?.learning_duration_minutes || 120} minutes daily session`;

  const cardTopicTitle =
    primaryChapter?.title ||
    primarySubject?.title ||
    sched?.linked_practice_chapter?.title ||
    "Open Learning Syllabus";

  const subjectCardBadge = primarySubject?.title
    ? primarySubject.title.replace(/^SUBJECT\s+\d+:\s*/i, "")
    : "CodexPetra Syllabus";

  return (
    <div className="space-y-8">
      {/* Compact Day & Upcoming Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6D28D9]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#60A5FA]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FB923C]" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-700 shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            Day {data.viewing_day} of {data.duration_days} · {timingLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {data.available_days.length > 0 && (
            <select
              value={data.viewing_day}
              onChange={(e) => {
                setViewMode("today");
                loadToday(Number(e.target.value));
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white text-slate-700"
            >
              {data.available_days.map((d) => (
                <option key={d.day_number} value={d.day_number}>
                  Day {String(d.day_number).padStart(2, "0")} — {d.title}
                </option>
              ))}
            </select>
          )}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("today")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === "today" ? "bg-[#6D28D9] text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setViewMode("upcoming")}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                viewMode === "upcoming" ? "bg-[#6D28D9] text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Upcoming ({upcomingDays.length})</span>
            </button>
          </div>
        </div>
      </div>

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

      {viewMode === "upcoming" ? (
        <section className="space-y-3">
          {upcomingDays.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No upcoming days scheduled after Day {String(data.current_day).padStart(2, "0")} yet.
            </div>
          ) : (
            upcomingDays.map((ud) => (
              <div
                key={ud.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white font-mono text-xs font-bold">
                      DAY {String(ud.day_number).padStart(2, "0")}
                    </span>
                    {ud.scheduled_date && <span className="text-xs font-medium text-slate-500">{ud.scheduled_date}</span>}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-violet-50 border border-violet-200 text-xs font-semibold text-[#6D28D9]">
                      <Clock className="w-3 h-3" />
                      {ud.start_time && ud.end_time ? `${ud.start_time} – ${ud.end_time}` : "Scheduled"} ·{" "}
                      {ud.learning_duration_minutes || 120} mins
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{ud.title}</h3>
                  {ud.syllabus_subject && (
                    <p className="text-xs text-slate-600">
                      <strong>Subject:</strong> {ud.syllabus_subject.title}
                      {ud.syllabus_chapters.length > 0 &&
                        ` — ${ud.syllabus_chapters.map((c) => c.title).join(", ")}`}
                    </p>
                  )}
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold shrink-0">
                  Opens on Day {String(ud.day_number).padStart(2, "0")}
                </span>
              </div>
            ))
          )}
        </section>
      ) : (
        <>
          {/* Clean Hero Header matching CodexPetra Layout */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-[1.15]">
                  {heroSplit.lead ? `${heroSplit.lead} ` : ""}
                  <span className="text-[#6D28D9]">{heroSplit.accent}</span>
                  {heroSplit.tail ? ` ${heroSplit.tail}` : ""}
                </h1>
                {/* Clean Hand-Drawn Warm Orange Accent Line */}
                <svg
                  viewBox="0 0 320 12"
                  className="w-64 sm:w-80 h-3 text-[#FB923C]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5C82 3.2 214 2.8 317 6.5"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                {heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={lessonHref}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Lesson</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setShowDailySubmit((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4 text-[#6D28D9]" />
                  <span>{blockingDailySub ? "Proof Submitted ✓" : "Submit Daily Proof"}</span>
                </button>
              </div>
            </div>

            {/* Right Clean Subject Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl border border-slate-200/80 bg-gradient-to-br from-violet-100/80 via-white to-indigo-50 p-7 overflow-hidden shadow-xs min-h-[185px] flex flex-col justify-between">
                <div className="absolute -right-8 -bottom-10 w-36 h-36 rounded-full bg-orange-400/20 pointer-events-none" />
                <div className="flex items-center justify-between gap-2 relative z-10">
                  <span className="px-2.5 py-1 rounded-lg bg-white/90 border border-violet-200 text-[11px] font-bold text-[#6D28D9]">
                    DAY {String(data.viewing_day).padStart(2, "0")} FOCUS
                  </span>
                  {sched?.scheduled_date && (
                    <span className="text-xs font-medium text-slate-500">{sched.scheduled_date}</span>
                  )}
                </div>
                <div className="relative z-10 pt-4">
                  <div className="font-intern-serif text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                    {subjectCardBadge}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {sched?.syllabus_chapters?.length
                      ? `${sched.syllabus_chapters.length} chapter scheduled today`
                      : "Structured hands-on coding & practice"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Today's Plan 3-Card Bento Grid */}
          <section className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-1 h-6 rounded-full bg-[#6D28D9]" />
              <h2 className="text-xl font-bold text-slate-900">
                Today&apos;s <span className="text-[#6D28D9]">plan</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1: Syllabus Learning (Soft Purple) */}
              <div className="rounded-3xl bg-gradient-to-br from-violet-50 to-white border border-violet-200/80 p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-violet-100 text-[#6D28D9] flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Syllabus learning</h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">{cardTopicTitle}</p>
                  </div>
                </div>
                <Link
                  href={lessonHref}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#6D28D9] hover:underline"
                >
                  <span>Open Lesson</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Card 2: Problem Solving (Soft Blue) */}
              <div className="rounded-3xl bg-gradient-to-br from-sky-50 to-white border border-sky-200/80 p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Problem solving</h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      {problemsToDisplay.length === 0
                        ? `No problems assigned for Day ${data.viewing_day}.`
                        : `${problemsToDisplay.filter((p) => p.isSelfSolved).length}/${problemsToDisplay.length} solved today`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Link
                    href="/intern/problems"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-sky-700 hover:underline"
                  >
                    <span>All problems</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  {problemsToDisplay.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowProblemsDrawer((v) => !v)}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      {showProblemsDrawer ? "Hide list" : "Solve inline"}
                    </button>
                  )}
                </div>
              </div>

              {/* Card 3: Project Development (Soft Green) */}
              <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-200/80 p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Rocket className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Project development</h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">
                      {sched?.project?.task
                        ? `${sched.project.project_name}: ${sched.project.task.title}`
                        : sched?.project
                        ? sched.project.project_name
                        : "No milestone today."}
                    </p>
                  </div>
                </div>
                <Link
                  href={sched?.project ? `/intern/projects/${sched.project.assignment_id}` : "/intern/tasks"}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-700 hover:underline"
                >
                  <span>{sched?.project ? "Open project" : "My projects"}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* Optional Inline Coding Problems List (if assigned or toggled) */}
          {problemsToDisplay.length > 0 && showProblemsDrawer && (
            <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Day {data.viewing_day} Coding Problems</h3>
              <div className="space-y-2">
                {problemsToDisplay.map((row, idx) => (
                  <div
                    key={row.problem.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={!row.progressId || busyKey === `prob-${row.progressId}`}
                        onClick={() => handleToggleProblemSolved(row.progressId, !row.isSelfSolved)}
                        className="cursor-pointer disabled:opacity-40"
                      >
                        {row.isSelfSolved ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          {idx + 1}. {row.problem.title}
                        </div>
                        <div className="text-[11px] text-slate-500 capitalize">
                          {row.problem.difficulty_level} · {row.problem.topic}
                          {row.isAdminVerified && " · Verified ✓"}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenProblem(row.problem)}
                      className="px-3 py-1.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                    >
                      Open Problem
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Clean LinkedIn Share Bar */}
          <section className="rounded-3xl bg-gradient-to-r from-white via-violet-50/40 to-violet-100/50 border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Share2 className="w-4 h-4 text-[#6D28D9]" />
                <h2 className="text-base font-bold text-slate-900">
                  Share on <span className="text-blue-700">LinkedIn</span>
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-violet-100 text-[#6D28D9] text-[11px] font-semibold">
                  {sched?.linkedin_required ? "Required" : "Optional"}
                </span>
              </div>
              {data.linkedin_submissions.length > 0 && (
                <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {data.linkedin_submissions.length} posted
                </span>
              )}
            </div>

            <form onSubmit={handleSubmitLinkedin} className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <HelpCircle className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={liSummary}
                  onChange={(e) => setLiSummary(e.target.value)}
                  placeholder="What did you learn today?"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#6D28D9]"
                />
              </div>
              <div className="md:col-span-5 relative">
                <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="url"
                  required
                  value={liUrl}
                  onChange={(e) => setLiUrl(e.target.value)}
                  placeholder="LinkedIn post URL"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#6D28D9]"
                />
              </div>
              <button
                type="submit"
                disabled={busyKey === "li-submit"}
                className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit</span>
              </button>
            </form>

            {data.linkedin_submissions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {data.linkedin_submissions.map((li) => (
                  <a
                    key={li.id}
                    href={li.post_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 hover:border-blue-400"
                  >
                    <ExternalLink className="w-3 h-3 text-blue-600" />
                    <span className="truncate max-w-[220px]">{li.learning_summary}</span>
                    <span className="font-semibold text-[#6D28D9] capitalize">
                      ({li.status.replace("_", " ")})
                    </span>
                  </a>
                ))}
              </div>
            )}

            <p className="text-xs text-slate-500">
              💡 <em>Tip:</em> Share your progress and inspire other learners!
            </p>
          </section>

          {/* Compact Daily Screenshot Drawer (Opened from Hero button or if submitted) */}
          {(showDailySubmit || blockingDailySub) && (
            <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">End-of-Day Work Proof</h2>
                <Link href="/intern/submissions" className="text-xs font-semibold text-[#6D28D9] hover:underline">
                  Full History →
                </Link>
              </div>

              {blockingDailySub ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    Day {String(data.viewing_day).padStart(2, "0")} daily work submitted (Status:{" "}
                    <strong className="capitalize">{blockingDailySub.status.replace("_", " ")}</strong>).
                  </span>
                </div>
              ) : (
                <form onSubmit={handleSubmitDailyWork} className="space-y-3">
                  <textarea
                    rows={3}
                    required
                    value={dailySummary}
                    onChange={(e) => setDailySummary(e.target.value)}
                    placeholder="Today's learning & coding work summary *"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={dailyProjectSummary}
                      onChange={(e) => setDailyProjectSummary(e.target.value)}
                      placeholder="Project / GitHub summary (optional)"
                      className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                    />
                    <input
                      type="url"
                      value={dailyLinkedinUrl}
                      onChange={(e) => setDailyLinkedinUrl(e.target.value)}
                      placeholder="LinkedIn post URL (optional)"
                      className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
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
                      <img src={dailyPreview} alt="Preview" className="h-14 rounded border border-slate-200 object-cover" />
                    )}
                  </div>
                  <input
                    type="text"
                    value={dailyRemarks}
                    onChange={(e) => setDailyRemarks(e.target.value)}
                    placeholder="Additional remarks (optional)"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                  />
                  <button
                    type="submit"
                    disabled={busyKey === "daily-submit"}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{busyKey === "daily-submit" ? "Submitting..." : "Submit Daily Work"}</span>
                  </button>
                </form>
              )}
            </section>
          )}
        </>
      )}

      {/* PROBLEM VIEWER MODAL */}
      {openProblem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex gap-2 text-[11px] font-semibold">
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-white">{openProblem.language}</span>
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
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono">
                  <div className="font-bold text-slate-500 mb-1">Sample Input</div>
                  <pre className="whitespace-pre-wrap">{openProblem.sample_input || "—"}</pre>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono">
                  <div className="font-bold text-slate-500 mb-1">Sample Output</div>
                  <pre className="whitespace-pre-wrap">{openProblem.sample_output || "—"}</pre>
                </div>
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
