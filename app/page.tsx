"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  History,
  PenTool,
  Timer,
  Compass,
  FileText,
  ChevronRight,
} from "lucide-react";
import { PublicNavbar } from "@/components/navigation/PublicNavbar";
import { PublicFooter } from "@/components/navigation/PublicFooter";
import { GATE_BRANCHES, useBranch, type GatePaperCode } from "@/context/BranchContext";
import { fetchPortalOverview, type PortalOverviewResponse } from "@/lib/api/questions";

const RESOURCE_HIGHLIGHTS = [
  {
    title: "Concept Notes & Formula Sheets",
    description:
      "Structured topic-wise notes, intuition summaries, and exam revision formulas.",
    href: "/resources",
    tag: "Study Guides",
  },
  {
    title: "Year-Wise & Subject-Wise PYQs",
    description:
      "Authentic GATE past questions with MCQ, MSQ, and NAT grading and step-by-step solutions.",
    href: "/pyq",
    tag: "Past Papers",
  },
  {
    title: "GATE Exam Simulator",
    description:
      "Timed 180-minute tests with interactive question palette, mark-for-review, and detailed review.",
    href: "/mock-tests",
    tag: "Exam Mode",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { branch, branchMeta, setBranch, branchHref } = useBranch();
  const [overview, setOverview] = useState<PortalOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingOverview(true);
      try {
        const data = await fetchPortalOverview(branch);
        if (!cancelled) setOverview(data);
      } catch {
        if (!cancelled) setOverview(null);
      } finally {
        if (!cancelled) setLoadingOverview(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [branch]);

  const handleSelectBranchCard = (code: GatePaperCode) => {
    setBranch(code, { syncUrl: false });
    router.push(`/dashboard?branch=${code}`);
  };

  const quickAccess = [
    {
      title: "Official Syllabus",
      description: `Browse complete ${branch} subject & topic weightage`,
      href: branchHref("/syllabus"),
      icon: BookOpen,
      accent: "text-[#2563EB]",
    },
    {
      title: "Previous Year Questions",
      description: `Filter verified ${branch} PYQs by subject, topic & year`,
      href: branchHref("/pyq"),
      icon: History,
      accent: "text-[#7C3AED]",
    },
    {
      title: "Practice Arena",
      description: `Solve ${branch} MCQ, MSQ & NAT questions with solutions`,
      href: branchHref("/practice"),
      icon: PenTool,
      accent: "text-[#2563EB]",
    },
    {
      title: "Mock Tests",
      description: `Full-length & subject-wise timed tests for GATE ${branch}`,
      href: branchHref("/mock-tests"),
      icon: Timer,
      accent: "text-[#7C3AED]",
    },
  ];

  const popularSubjects = overview?.popular_subjects?.slice(0, 6) || [];
  const recentQuestions = overview?.recent_questions?.slice(0, 4) || [];
  const stats = overview?.stats;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-950">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section with Subtle Architectural Grid */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(148, 163, 184, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.14) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
              maskImage:
                "linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 70%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 70%, transparent 100%)",
            }}
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Hero Copy & CTAs */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center px-3 py-1.5 bg-white/95 border border-purple-200 text-[#7C3AED] font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] shadow-2xs">
                  OPEN ACCESS GATE PREPARATION PLATFORM • ZERO LOGIN REQUIRED
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black uppercase tracking-tight text-slate-950 leading-[1.04]">
                  Master GATE With{" "}
                  <span className="text-[#2563EB] block sm:inline">
                    Structured Syllabi,
                  </span>{" "}
                  <span className="text-[#7C3AED]">PYQs</span> &amp; Real{" "}
                  <span className="block sm:inline">Mock Exams</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                  Pick your engineering paper and move smoothly from syllabus topics and concept
                  notes to topic-wise Previous Year Questions, practice sets, and full-length
                  timed mock tests.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={`/dashboard?branch=${branch}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                  >
                    <span>Explore GATE {branch} Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={branchHref("/syllabus")}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <span>View {branch} Syllabus</span>
                  </Link>
                  <Link
                    href={branchHref("/mock-tests")}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#7C3AED] border border-purple-200/80 text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <span>Take Mock Test</span>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-500 font-medium">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#2563EB] inline-block" />
                    6 Engineering Papers (CS, DA, EC, EE, ME, CE)
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#7C3AED] inline-block" />
                    MCQ, MSQ &amp; NAT Practice Engine
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#2563EB] inline-block" />
                    Instant Solutions &amp; Analysis
                  </span>
                </div>
              </div>

              {/* Right Active Paper Context Architectural Panel */}
              <div className="lg:col-span-5">
                <div className="bg-white border border-slate-200 border-t-[3px] border-t-[#2563EB] shadow-[0_12px_32px_-12px_rgba(15,23,42,0.08)]">
                  <div className="px-6 py-5 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                        Active Paper Context
                      </p>
                      <h2 className="text-lg font-extrabold text-slate-950 mt-1 tracking-tight">
                        GATE {branchMeta.code} — {branchMeta.shortName}
                      </h2>
                    </div>
                    <span className="px-2.5 py-1 border border-blue-200 bg-blue-50 text-[#2563EB] font-mono text-xs font-bold shrink-0">
                      {branch}
                    </span>
                  </div>

                  {/* 2x2 Hairline Metric Grid */}
                  <div className="grid grid-cols-2 border-y border-slate-200 divide-x divide-y divide-slate-200">
                    <div className="p-5 bg-white">
                      <p className="text-xs font-medium text-slate-500">Syllabus Subjects</p>
                      <p className="text-3xl font-black text-slate-950 mt-1.5 tabular-nums">
                        {loadingOverview ? "—" : stats?.total_subjects ?? 0}
                      </p>
                    </div>
                    <div className="p-5 bg-white">
                      <p className="text-xs font-medium text-slate-500">Covered Topics</p>
                      <p className="text-3xl font-black text-slate-950 mt-1.5 tabular-nums">
                        {loadingOverview ? "—" : stats?.total_topics ?? 0}
                      </p>
                    </div>
                    <div className="p-5 bg-white">
                      <p className="text-xs font-medium text-slate-500">PYQs &amp; Practice</p>
                      <p className="text-3xl font-black text-[#2563EB] mt-1.5 tabular-nums">
                        {loadingOverview ? "—" : stats?.total_questions ?? 0}
                      </p>
                    </div>
                    <div className="p-5 bg-white">
                      <p className="text-xs font-medium text-slate-500">Mock Tests</p>
                      <p className="text-3xl font-black text-[#7C3AED] mt-1.5 tabular-nums">
                        {loadingOverview ? "—" : stats?.total_mock_tests ?? 0}
                      </p>
                    </div>
                  </div>

                  {/* Instant Branch Switcher Strip */}
                  <div className="px-6 py-4 bg-slate-50/40">
                    <p className="text-[11px] font-semibold text-slate-500 mb-2.5">
                      Switch Branch Context Instantly:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {GATE_BRANCHES.map((b) => (
                        <button
                          key={b.code}
                          type="button"
                          onClick={() => setBranch(b.code, { syncUrl: false })}
                          className={`px-3 py-1.5 font-mono text-xs font-bold border transition-colors ${
                            b.code === branch
                              ? "bg-[#2563EB] text-white border-[#2563EB]"
                              : "bg-white text-slate-700 border-slate-200 hover:border-blue-400 hover:text-[#2563EB]"
                          }`}
                        >
                          {b.code}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Access Bento Strip */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
                Quick Access for GATE {branch}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-950 mt-1">
                Start Preparing in One Click
              </h2>
            </div>
            <Link
              href={branchHref("/dashboard")}
              className="text-xs sm:text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              <span>Open Full {branch} Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-white">
            {quickAccess.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group p-6 hover:bg-slate-50/70 transition-colors flex flex-col justify-between min-h-[168px]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-bold text-slate-950 group-hover:text-[#2563EB] transition-colors">
                        {card.title}
                      </h3>
                      <Icon className={`w-4 h-4 shrink-0 ${card.accent}`} />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                  <div className="mt-6 pt-3 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                    <span>Launch Module</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Dedicated Branch Portals */}
        <section className="bg-slate-50/50 border-y border-slate-200 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7C3AED]">
                Choose Your Engineering Stream
              </span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-950 mt-1">
                Dedicated Branch Portals
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                Select a GATE paper to lock your preparation workspace exclusively to that
                branch&apos;s official syllabus, PYQs, and mock exams.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-slate-200 bg-white">
              {GATE_BRANCHES.map((item) => {
                const isSelected = item.code === branch;
                const matchedBackend = overview?.branches?.find(
                  (b) => b.code === item.backendBranchCode || b.paper_code === item.code
                );
                return (
                  <div
                    key={item.code}
                    className={`border-r border-b border-slate-200 p-6 flex flex-col justify-between transition-colors ${
                      isSelected ? "bg-blue-50/25" : "bg-white hover:bg-slate-50/50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span
                          className="px-2.5 py-1 font-mono text-[11px] font-bold text-white uppercase tracking-wider"
                          style={{ backgroundColor: item.accentHex }}
                        >
                          GATE {item.code}
                        </span>
                        {isSelected && (
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2563EB]">
                            Active Paper
                          </span>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-extrabold text-slate-950 leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                        {item.tagline}
                      </p>

                      <div className="mt-5 font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        {matchedBackend
                          ? `${matchedBackend.subjects_count ?? 0} SUBJECTS • ${matchedBackend.topics_count ?? 0} TOPICS • ${matchedBackend.questions_count ?? 0} QUESTIONS`
                          : "0 SUBJECTS • 0 TOPICS • 0 QUESTIONS"}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectBranchCard(item.code)}
                        className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        Open {item.code} Dashboard
                      </button>
                      <Link
                        href={`/syllabus?branch=${item.code}`}
                        className="text-xs font-bold text-slate-900 hover:text-[#7C3AED] transition-colors"
                      >
                        Syllabus →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Popular Subjects & Recently Added Questions */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
          {/* Popular Subjects */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
                  GATE {branch} Core Curriculum
                </span>
                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-950 mt-1">
                  Popular {branchMeta.shortName} Subjects
                </h2>
              </div>
              <Link
                href={branchHref("/subjects")}
                className="text-xs sm:text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
              >
                <span>Explore All {branch} Subjects</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loadingOverview ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-slate-200">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="h-44 border-r border-b border-slate-200 bg-slate-50/70 animate-pulse"
                  />
                ))}
              </div>
            ) : popularSubjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-slate-200 bg-white">
                {popularSubjects.map((sub, idx) => (
                  <Link
                    key={sub.id}
                    href={branchHref(`/subjects/${sub.slug}`)}
                    className="group border-r border-b border-slate-200 p-6 hover:bg-slate-50/70 transition-colors flex flex-col justify-between min-h-[192px]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3 font-mono text-[11px] uppercase tracking-wider">
                        <span className="font-bold text-[#7C3AED]">
                          {sub.topics_count ?? sub.topics?.length ?? 0} Topics
                        </span>
                        <span className="text-slate-400">Section #{idx + 1}</span>
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-950 group-hover:text-[#2563EB] transition-colors">
                        {sub.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                        {sub.description ||
                          `Explore complete GATE ${branch} syllabus topics, PYQs, and notes for ${sub.name}.`}
                      </p>
                    </div>
                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                      <span>View Subject Details</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No subjects found yet for GATE {branch}. Switch branches or explore the syllabus page.
                </p>
                <Link
                  href={branchHref("/syllabus")}
                  className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-[#2563EB] hover:underline"
                >
                  Open Syllabus Explorer <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Recently Added Questions */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7C3AED]">
                  Freshly Added Problem Bank
                </span>
                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-950 mt-1">
                  Recently Added GATE {branch} Questions
                </h2>
              </div>
              <Link
                href={branchHref("/pyq")}
                className="text-xs sm:text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
              >
                <span>Browse Question Bank</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {recentQuestions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-slate-200 bg-white">
                {recentQuestions.map((q) => (
                  <Link
                    key={q.id}
                    href={branchHref(q.is_pyq ? "/pyq" : "/practice", {
                      subject: q.subject_slug,
                      questionId: q.id,
                    })}
                    className="group border-r border-b border-slate-200 p-6 hover:bg-slate-50/70 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="px-2 py-0.5 bg-blue-50 text-[#2563EB] border border-blue-200 font-mono text-[10px] font-bold uppercase">
                          {q.question_type}
                        </span>
                        <span className="px-2 py-0.5 bg-purple-50 text-[#7C3AED] border border-purple-200 font-mono text-[10px] font-bold uppercase">
                          {q.is_pyq && q.pyq_year ? `GATE ${q.pyq_year}` : "Practice"}
                        </span>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-mono text-[10px] font-semibold uppercase">
                          {q.difficulty}
                        </span>
                        <span className="text-xs text-slate-500 ml-auto font-medium">
                          {q.subject_name}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-800 line-clamp-2 leading-relaxed">
                        {q.statement}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                      <span>{q.topic_name || "Solve Question"}</span>
                      <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        Solve Now <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="border border-slate-200 bg-slate-50 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-slate-600">
                  Explore GATE {branch} questions directly in our PYQ Archive and Practice Arena.
                </p>
                <div className="flex gap-3">
                  <Link
                    href={branchHref("/pyq")}
                    className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
                  >
                    Open PYQs
                  </Link>
                  <Link
                    href={branchHref("/practice")}
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold"
                  >
                    Open Practice
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Study Resources Banner */}
        <section className="bg-slate-50/70 border-t border-slate-200 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7C3AED]">
                  Curated Preparation Toolkit
                </span>
                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-950 mt-1">
                  Preparation Resources &amp; Revision Guides
                </h2>
              </div>
              <Link
                href={branchHref("/resources")}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2563EB] hover:underline"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Study Resources</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border border-slate-200 divide-y md:divide-y-0 md:divide-x divide-slate-200 bg-white">
              {RESOURCE_HIGHLIGHTS.map((res) => (
                <Link
                  key={res.title}
                  href={branchHref(res.href)}
                  className="group p-6 hover:bg-slate-50/70 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] bg-purple-50 border border-purple-200 px-2.5 py-1 mb-4">
                      <FileText className="w-3 h-3" />
                      {res.tag}
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-950 group-hover:text-[#2563EB] transition-colors">
                      {res.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                      {res.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-100 text-xs font-semibold text-[#2563EB] inline-flex items-center gap-1">
                    <span>Open Resource</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
