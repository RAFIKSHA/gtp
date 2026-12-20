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
  Sparkles,
  CheckCircle2,
  ChevronRight,
  Layers,
  GraduationCap,
} from "lucide-react";
import { PublicNavbar } from "@/components/navigation/PublicNavbar";
import { PublicFooter } from "@/components/navigation/PublicFooter";
import { GATE_BRANCHES, useBranch, type GatePaperCode } from "@/context/BranchContext";
import { fetchPortalOverview, type PortalOverviewResponse } from "@/lib/api/questions";

const RESOURCE_HIGHLIGHTS = [
  {
    title: "Concept Notes & Formula Sheets",
    description: "Structured topic-wise notes, intuition summaries, and exam revision formulas.",
    href: "/resources",
    tag: "Study Guides",
  },
  {
    title: "Year-Wise & Subject-Wise PYQs",
    description: "Authentic GATE past questions with MCQ, MSQ, and NAT grading and step-by-step solutions.",
    href: "/pyq",
    tag: "Past Papers",
  },
  {
    title: "GATE Exam Simulator",
    description: "Timed 180-minute tests with interactive question palette, mark-for-review, and detailed review.",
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
      accent: "bg-blue-50 text-[#2563EB]",
    },
    {
      title: "Previous Year Questions",
      description: `Filter verified ${branch} PYQs by subject, topic & year`,
      href: branchHref("/pyq"),
      icon: History,
      accent: "bg-purple-50 text-[#7C3AED]",
    },
    {
      title: "Practice Arena",
      description: `Solve ${branch} MCQ, MSQ & NAT questions with solutions`,
      href: branchHref("/practice"),
      icon: PenTool,
      accent: "bg-blue-50 text-[#2563EB]",
    },
    {
      title: "Mock Tests",
      description: `Full-length & subject-wise timed tests for GATE ${branch}`,
      href: branchHref("/mock-tests"),
      icon: Timer,
      accent: "bg-purple-50 text-[#7C3AED]",
    },
  ];

  const popularSubjects = overview?.popular_subjects?.slice(0, 6) || [];
  const recentQuestions = overview?.recent_questions?.slice(0, 4) || [];
  const stats = overview?.stats;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-blue-50/50 via-white to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-[#7C3AED] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Open Access GATE Preparation Platform • Zero Login Required</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                  Master GATE with{" "}
                  <span className="text-[#2563EB]">Structured Syllabi</span>,{" "}
                  <span className="text-[#7C3AED]">PYQs</span> & Real Mock Exams
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                  Pick your engineering paper and move seamlessly from syllabus topics and concept
                  notes to topic-wise Previous Year Questions, practice sets, and full-length
                  timed mock tests.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={`/dashboard?branch=${branch}`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
                  >
                    <span>Explore GATE {branch} Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={branchHref("/syllabus")}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-sm font-semibold transition-colors"
                  >
                    <BookOpen className="w-4 h-4 text-[#7C3AED]" />
                    <span>View {branch} Syllabus</span>
                  </Link>
                  <Link
                    href={branchHref("/mock-tests")}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#7C3AED] text-sm font-semibold transition-colors"
                  >
                    <Timer className="w-4 h-4" />
                    <span>Take Mock Test</span>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-3 text-xs sm:text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                    6 Engineering Papers (CS, DA, EC, EE, ME, CE)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#7C3AED]" />
                    MCQ, MSQ & NAT Practice Engine
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                    Instant Solutions & Analysis
                  </span>
                </div>
              </div>

              {/* Right Student Journey Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#7C3AED]">
                        Active Paper Context
                      </p>
                      <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                        GATE {branchMeta.code} — {branchMeta.shortName}
                      </h2>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold">
                      {branch}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                      <p className="text-xs text-slate-500">Syllabus Subjects</p>
                      <p className="text-2xl font-bold text-slate-900 mt-0.5">
                        {loadingOverview ? "—" : stats?.total_subjects ?? 0}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                      <p className="text-xs text-slate-500">Covered Topics</p>
                      <p className="text-2xl font-bold text-slate-900 mt-0.5">
                        {loadingOverview ? "—" : stats?.total_topics ?? 0}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                      <p className="text-xs text-slate-500">PYQs & Practice</p>
                      <p className="text-2xl font-bold text-[#2563EB] mt-0.5">
                        {loadingOverview ? "—" : stats?.total_questions ?? 0}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                      <p className="text-xs text-slate-500">Mock Tests</p>
                      <p className="text-2xl font-bold text-[#7C3AED] mt-0.5">
                        {loadingOverview ? "—" : stats?.total_mock_tests ?? 0}
                      </p>
                    </div>
                  </div>

                  <div className="pt-1">
                    <p className="text-xs font-semibold text-slate-500 mb-2">
                      Switch Branch Context Instantly:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {GATE_BRANCHES.map((b) => (
                        <button
                          key={b.code}
                          type="button"
                          onClick={() => setBranch(b.code, { syncUrl: false })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                            b.code === branch
                              ? "bg-[#2563EB] text-white border-[#2563EB]"
                              : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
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

        {/* Quick Access Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Quick Access for GATE {branch}
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                Start Preparing in One Click
              </h2>
            </div>
            <Link
              href={branchHref("/dashboard")}
              className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              <span>Open Full {branch} Dashboard</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickAccess.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${card.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-[#2563EB] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                    <span>Launch Module</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Branch Selection Cards */}
        <section className="bg-slate-50/70 border-y border-slate-200 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-8">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7C3AED]">
                Choose Your Engineering Stream
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Dedicated Branch Portals
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                Select a GATE paper to lock your preparation workspace exclusively to that
                branch&apos;s official syllabus, PYQs, and mock exams.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {GATE_BRANCHES.map((item) => {
                const isSelected = item.code === branch;
                const matchedBackend = overview?.branches?.find(
                  (b) => b.code === item.backendBranchCode || b.paper_code === item.code
                );
                return (
                  <div
                    key={item.code}
                    className={`rounded-2xl bg-white border p-6 transition-all flex flex-col justify-between ${
                      isSelected
                        ? "border-[#2563EB] ring-2 ring-blue-100 shadow-sm"
                        : "border-slate-200 hover:border-blue-300 hover:shadow-md"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className="px-3 py-1 rounded-lg text-xs font-bold text-white"
                          style={{ backgroundColor: item.accentHex }}
                        >
                          GATE {item.code}
                        </span>
                        {isSelected && (
                          <span className="text-[11px] font-semibold text-[#2563EB] bg-blue-50 px-2.5 py-0.5 rounded-full">
                            Active Paper
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.tagline}</p>

                      {matchedBackend && (
                        <div className="flex items-center gap-4 mt-4 text-xs text-slate-500 font-medium">
                          <span>{matchedBackend.subjects_count ?? 0} Subjects</span>
                          <span>•</span>
                          <span>{matchedBackend.topics_count ?? 0} Topics</span>
                          <span>•</span>
                          <span>{matchedBackend.questions_count ?? 0} Questions</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectBranchCard(item.code)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-blue-700"
                      >
                        <GraduationCap className="w-4 h-4" />
                        <span>Open {item.code} Dashboard</span>
                      </button>
                      <Link
                        href={`/syllabus?branch=${item.code}`}
                        className="text-xs font-semibold text-slate-600 hover:text-[#7C3AED]"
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
                <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  GATE {branch} Core Curriculum
                </span>
                <h2 className="text-2xl font-bold text-slate-900 mt-1">
                  Popular {branchMeta.shortName} Subjects
                </h2>
              </div>
              <Link
                href={branchHref("/subjects")}
                className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
              >
                <span>Explore All {branch} Subjects</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {loadingOverview ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-36 rounded-2xl border border-slate-200 bg-slate-50 animate-pulse"
                  />
                ))}
              </div>
            ) : popularSubjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {popularSubjects.map((sub) => (
                  <Link
                    key={sub.id}
                    href={branchHref(`/subjects/${sub.slug}`)}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] bg-purple-50 px-2.5 py-0.5 rounded-full">
                          <Layers className="w-3 h-3" />
                          {sub.topics_count ?? sub.topics?.length ?? 0} Topics
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          Section #{sub.order_index}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-[#2563EB] transition-colors">
                        {sub.name}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                        {sub.description || `Explore complete GATE ${branch} syllabus topics, PYQs, and notes for ${sub.name}.`}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                      <span>View Subject Details</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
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
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7C3AED]">
                  Freshly Added Problem Bank
                </span>
                <h2 className="text-2xl font-bold text-slate-900 mt-1">
                  Recently Added GATE {branch} Questions
                </h2>
              </div>
              <Link
                href={branchHref("/pyq")}
                className="text-sm font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
              >
                <span>Browse Question Bank</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {recentQuestions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentQuestions.map((q) => (
                  <Link
                    key={q.id}
                    href={branchHref(q.is_pyq ? "/pyq" : "/practice", {
                      subject: q.subject_slug,
                      questionId: q.id,
                    })}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2.5">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#2563EB] text-[11px] font-bold">
                          {q.question_type}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-[#7C3AED] text-[11px] font-semibold">
                          {q.is_pyq && q.pyq_year ? `GATE ${q.pyq_year}` : "Practice"}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium">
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
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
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
                    className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold"
                  >
                    Open Practice
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Study Resources Banner */}
        <section className="bg-blue-50/50 border-t border-slate-200 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7C3AED]">
                  Curated Preparation Toolkit
                </span>
                <h2 className="text-2xl font-bold text-slate-900 mt-1">
                  Preparation Resources & Revision Guides
                </h2>
              </div>
              <Link
                href={branchHref("/resources")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Study Resources</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {RESOURCE_HIGHLIGHTS.map((res) => (
                <Link
                  key={res.title}
                  href={branchHref(res.href)}
                  className="rounded-2xl bg-white border border-slate-200 p-6 hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#7C3AED] bg-purple-50 px-2.5 py-1 rounded-full mb-3">
                      <FileText className="w-3 h-3" />
                      {res.tag}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{res.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{res.description}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-[#2563EB] inline-flex items-center gap-1">
                    <span>Open Resource</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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
