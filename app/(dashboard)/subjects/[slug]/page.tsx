"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  FileText,
  History,
  Loader2,
  PenTool,
  AlertCircle,
} from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { useBranch } from "@/context/BranchContext";
import {
  fetchSubjectDetail,
  toggleTopicCompletion,
  type SubjectDetailResponse,
} from "@/lib/api/questions";

export default function SubjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { branch, branchHref } = useBranch();
  const [subject, setSubject] = useState<SubjectDetailResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchSubjectDetail(slug)
      .then((data) => {
        if (active) setSubject(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load subject details");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleToggleTopic = async (topicId: number) => {
    try {
      const res = await toggleTopicCompletion(topicId);
      setSubject((prev) =>
        prev
          ? {
              ...prev,
              topics: (prev.topics || []).map((t) =>
                t.id === topicId ? { ...t, is_completed: res.is_completed } : t
              ),
            }
          : prev
      );
    } catch {
      // Ignore toggle error
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
        <p className="text-xs font-medium">Loading subject syllabus & question bank...</p>
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Subject Not Found</h1>
        <p className="text-sm text-slate-600">
          {error || "We could not find this GATE subject in the catalog."}
        </p>
        <Link href={branchHref("/subjects")}>
          <Button variant="primary" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to GATE {branch} Subjects
          </Button>
        </Link>
      </div>
    );
  }

  const topics = subject.topics || [];
  const completedCount = topics.filter((t) => t.is_completed).length;
  const pct = topics.length > 0 ? Math.round((completedCount / topics.length) * 100) : 0;

  return (
    <div className="space-y-8 pb-12">
      <Breadcrumbs
        items={[
          { label: `GATE ${branch}`, href: branchHref("/dashboard") },
          { label: "Subjects", href: branchHref("/subjects") },
          { label: subject.name },
        ]}
      />

      {/* Subject Overview Banner */}
      <section className="rounded-3xl border border-slate-200 bg-gradient-to-r from-blue-50/70 via-white to-purple-50/60 p-6 md:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blue" size="sm">
                GATE {branch} Subject
              </Badge>
              <Badge variant="purple" size="sm">
                Module #{subject.order_index}
              </Badge>
              <Badge variant="outline" size="sm">
                {topics.length} Topics
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {subject.name}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {subject.description ||
                `Complete GATE ${branch} study unit covering syllabus topics, revision notes, past year questions, and practice sets for ${subject.name}.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href={branchHref("/pyq", { subject: subject.slug })}>
              <Button variant="primary" size="md" leftIcon={<History className="w-4 h-4" />}>
                Subject PYQs ({subject.total_pyqs ?? 0})
              </Button>
            </Link>
            <Link href={branchHref("/practice", { subject: subject.slug })}>
              <Button variant="secondary" size="md" leftIcon={<PenTool className="w-4 h-4" />}>
                Practice ({subject.total_questions ?? 0})
              </Button>
            </Link>
          </div>
        </div>

        {/* Completion Progress Bar */}
        <div className="pt-4 border-t border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-700">
              Topic Mastery Progress ({completedCount} of {topics.length} topics completed)
            </span>
            <span className="text-[#2563EB]">{pct}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${pct}%`,
                background: "linear-gradient(90deg, #2563EB 0%, #7C3AED 100%)",
              }}
            />
          </div>
        </div>
      </section>

      {/* Complete Syllabus Topics List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle>Complete Topics & Study Notes</CardTitle>
              <CardDescription>
                Follow topics sequentially, mark completed modules, and launch topic-wise PYQs or practice.
              </CardDescription>
            </div>
            <Link
              href={branchHref("/syllabus")}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              ← Back to Full {branch} Syllabus
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {topics.length > 0 ? (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {topics.map((topic) => (
                <div
                  key={topic.id}
                  className="p-4 bg-white hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleTopic(topic.id)}
                      aria-label={`Toggle ${topic.name}`}
                      className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors shrink-0"
                    >
                      {topic.is_completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div>
                      <Link
                        href={branchHref(`/learning-path/${subject.slug}/${topic.slug}`)}
                        className="text-sm font-bold text-slate-900 hover:text-[#2563EB]"
                      >
                        {topic.order_index}. {topic.name}
                      </Link>
                      {topic.summary && (
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">{topic.summary}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pl-8 md:pl-0 shrink-0">
                    <Link href={branchHref(`/learning-path/${subject.slug}/${topic.slug}`)}>
                      <Button variant="primary" size="sm" leftIcon={<FileText className="w-3.5 h-3.5" />}>
                        Concept Notes
                      </Button>
                    </Link>
                    <Link href={branchHref("/pyq", { subject: subject.slug, topic: topic.slug })}>
                      <Button variant="secondary" size="sm">
                        Topic PYQs
                      </Button>
                    </Link>
                    <Link href={branchHref("/practice", { subject: subject.slug, topic: topic.slug })}>
                      <Button variant="ghost" size="sm">
                        Practice
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-slate-500">
              No topics have been published under {subject.name} yet.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Topic-Wise PYQs & Sample Practice Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent {subject.name} PYQs</CardTitle>
              <Link
                href={branchHref("/pyq", { subject: subject.slug })}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                View All PYQs →
              </Link>
            </div>
            <CardDescription>Verified GATE questions from past examinations.</CardDescription>
          </CardHeader>
          <CardContent>
            {subject.recent_pyqs && subject.recent_pyqs.length > 0 ? (
              <div className="space-y-3">
                {subject.recent_pyqs.map((q) => (
                  <Link
                    key={q.id}
                    href={branchHref("/pyq", { subject: subject.slug, questionId: q.id })}
                    className="block p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 bg-slate-50/40 hover:bg-white transition-all"
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Badge variant="purple" size="sm">
                        GATE {q.pyq_year || "PYQ"}
                      </Badge>
                      <Badge variant="blue" size="sm">
                        {q.question_type}
                      </Badge>
                      <span className="text-[11px] text-slate-500 ml-auto">{q.topic_name}</span>
                    </div>
                    <p className="text-xs text-slate-800 line-clamp-2">{q.statement}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-500">
                Open the PYQ Archive to browse available questions for this subject.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Practice Question Preview</CardTitle>
              <Link
                href={branchHref("/practice", { subject: subject.slug })}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Start Full Practice →
              </Link>
            </div>
            <CardDescription>Hands-on MCQ, MSQ & NAT drills with instant solutions.</CardDescription>
          </CardHeader>
          <CardContent>
            {subject.sample_practice && subject.sample_practice.length > 0 ? (
              <div className="space-y-3">
                {subject.sample_practice.map((q) => (
                  <Link
                    key={q.id}
                    href={branchHref("/practice", { subject: subject.slug, questionId: q.id })}
                    className="block p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 bg-slate-50/40 hover:bg-white transition-all"
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Badge variant="blue" size="sm">
                        {q.question_type}
                      </Badge>
                      <Badge variant="outline" size="sm">
                        {q.difficulty}
                      </Badge>
                      <span className="text-[11px] text-slate-500 ml-auto">{q.topic_name}</span>
                    </div>
                    <p className="text-xs text-slate-800 line-clamp-2">{q.statement}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-500">
                Launch Practice Arena to solve all available {subject.name} questions.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Related Study Resources */}
      <Card>
        <CardHeader>
          <CardTitle>Related Study Resources for {subject.name}</CardTitle>
          <CardDescription>
            Revision checklists, formula summaries, and full-length tests for GATE {branch}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href={branchHref("/resources")}
              className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Compass className="w-5 h-5 text-[#2563EB]" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Study Guides & Formulas</p>
                  <p className="text-xs text-slate-500">Branch reference sheet</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              href={branchHref("/mock-tests")}
              className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-[#7C3AED]" />
                <div>
                  <p className="text-sm font-bold text-slate-900">GATE {branch} Mock Tests</p>
                  <p className="text-xs text-slate-500">Timed exam evaluation</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              href={branchHref("/bookmarks")}
              className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-[#2563EB]" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Bookmarked Questions</p>
                  <p className="text-xs text-slate-500">Saved for quick review</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
