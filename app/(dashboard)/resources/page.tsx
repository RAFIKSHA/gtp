"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  FileText,
  History,
  Timer,
  ArrowRight,
  Compass,
  Sparkles,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { BranchSwitcher } from "@/components/navigation/BranchSwitcher";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { useBranch } from "@/context/BranchContext";
import { fetchSubjects } from "@/lib/api/questions";
import type { SubjectItem } from "@/types/question";

export default function StudyResourcesPage() {
  const { branch, branchMeta, branchHref } = useBranch();
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchSubjects(branch, branchMeta.backendBranchCode)
      .then((data) => {
        if (active) setSubjects(data || []);
      })
      .catch(() => {
        if (active) setSubjects([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [branch, branchMeta.backendBranchCode]);

  return (
    <div className="space-y-8 pb-12">
      <div>
        <Breadcrumbs
          items={[
            { label: `GATE ${branch}`, href: branchHref("/dashboard") },
            { label: "Study Resources" },
          ]}
        />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                GATE {branch} Study Resources & Guides
              </h1>
              <Badge variant="purple" size="sm">
                {branchMeta.shortName}
              </Badge>
            </div>
            <p className="text-sm text-slate-600 mt-1">
              Concept notes, quick revision summaries, PYQ banks, and preparation checklists curated
              for GATE {branchMeta.name}.
            </p>
          </div>
          <Link href={branchHref("/syllabus")}>
            <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Open Official Syllabus
            </Button>
          </Link>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <BranchSwitcher />
      </div>

      {/* Core Preparation Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card>
          <CardHeader>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-2">
              <BookOpen className="w-5 h-5" />
            </div>
            <CardTitle>Structured Concept Notes</CardTitle>
            <CardDescription>
              Topic-by-topic explanations and high-yield revision sheets organized by subject.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href={branchHref("/syllabus")}>
              <Button variant="secondary" size="sm" className="w-full" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Browse {branch} Notes
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#7C3AED] flex items-center justify-center mb-2">
              <History className="w-5 h-5" />
            </div>
            <CardTitle>Year-Wise PYQ Bank</CardTitle>
            <CardDescription>
              Authentic GATE past papers with verified answer keys and numerical precision ranges.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href={branchHref("/pyq")}>
              <Button variant="secondary" size="sm" className="w-full" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Open {branch} PYQs
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-2">
              <Timer className="w-5 h-5" />
            </div>
            <CardTitle>Full Exam Simulator</CardTitle>
            <CardDescription>
              Timed tests mirroring actual GATE pattern, question palette, and post-exam analysis.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href={branchHref("/mock-tests")}>
              <Button variant="secondary" size="sm" className="w-full" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Take {branch} Mock Test
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Subject-wise Notes & Topic Guides */}
      <Card>
        <CardHeader>
          <CardTitle>Subject Study Guides & Revision Links ({branch})</CardTitle>
          <CardDescription>
            Jump directly into any subject&apos;s notes, quick revision summaries, and practice drills.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-[#2563EB]" />
              Loading subject guides...
            </div>
          ) : subjects.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No subject study guides published yet for GATE {branch}.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjects.map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={branchHref(`/subjects/${sub.slug}`)}
                      className="text-sm font-bold text-slate-900 hover:text-[#2563EB]"
                    >
                      {sub.name}
                    </Link>
                    <Badge variant="outline" size="sm">
                      {sub.topics?.length || sub.topics_count || 0} Topics
                    </Badge>
                  </div>

                  {sub.topics && sub.topics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {sub.topics.slice(0, 4).map((t) => (
                        <Link
                          key={t.id}
                          href={branchHref(`/learning-path/${sub.slug}/${t.slug}`)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:text-[#2563EB]"
                        >
                          <FileText className="w-3 h-3 text-[#7C3AED]" />
                          {t.name}
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-xs font-semibold">
                    <Link
                      href={branchHref(`/subjects/${sub.slug}`)}
                      className="text-[#2563EB] hover:underline"
                    >
                      All {sub.name} Notes & PYQs →
                    </Link>
                    <Link
                      href={branchHref("/practice", { subject: sub.slug })}
                      className="text-[#7C3AED] hover:underline"
                    >
                      Practice Set
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommended Study Strategy */}
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-r from-blue-50/70 to-purple-50/70 p-6 md:p-8 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
          <Sparkles className="w-4 h-4" />
          Recommended GATE Preparation Loop
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-slate-700">
          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
            <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
            <p className="font-bold text-slate-900">1. Master Syllabus</p>
            <p>Pick your branch paper and read topic concept notes sequentially.</p>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
            <CheckCircle2 className="w-4 h-4 text-[#7C3AED]" />
            <p className="font-bold text-slate-900">2. Solve Topic PYQs</p>
            <p>Validate concepts against official past GATE examination questions.</p>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
            <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
            <p className="font-bold text-slate-900">3. Drill Practice Sets</p>
            <p>Practice MCQ, MSQ & NAT formats under difficulty filters.</p>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1">
            <Compass className="w-4 h-4 text-[#7C3AED]" />
            <p className="font-bold text-slate-900">4. Simulate Mock Exams</p>
            <p>Take full-length timed mock tests and analyze weak topics.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
