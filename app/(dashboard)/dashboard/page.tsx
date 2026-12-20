"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  CheckSquare,
  FileCheck2,
  Target,
  ArrowRight,
  BookOpen,
  AlertCircle,
  Award,
  Clock,
  History,
  PenTool,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { BranchSwitcher } from "@/components/navigation/BranchSwitcher";
import { useBranch } from "@/context/BranchContext";
import type { AnalyticsDashboardResponse } from "@/types/analytics";
import { apiClient } from "@/lib/api/client";
import { fetchPortalOverview, type PortalOverviewResponse } from "@/lib/api/questions";

export default function StudentDashboardPage() {
  const { branch, branchMeta, branchHref } = useBranch();
  const [analytics, setAnalytics] = useState<AnalyticsDashboardResponse | null>(null);
  const [portalOverview, setPortalOverview] = useState<PortalOverviewResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.allSettled([
      fetchPortalOverview(branch),
      apiClient<AnalyticsDashboardResponse>("/api/v1/analytics/dashboard/", {
        params: { branch },
        cache: "no-store",
      }),
    ]).then(([overviewRes, analyticsRes]) => {
      if (!active) return;
      if (overviewRes.status === "fulfilled") {
        setPortalOverview(overviewRes.value);
      } else {
        setPortalOverview(null);
      }
      if (analyticsRes.status === "fulfilled") {
        setAnalytics(analyticsRes.value);
      } else {
        setAnalytics(null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [branch]);

  const overview = analytics?.overview;
  const recommendations = analytics?.recommendations || [];
  const primaryRecommendation = recommendations[0];
  const weakTopics = recommendations.filter((r) => r.type === "weak_topic");
  const strongTopics = recommendations.filter((r) => r.type === "strength");
  const branchSubjects = portalOverview?.popular_subjects || [];
  const stats = portalOverview?.stats;

  return (
    <div className="space-y-8 pb-12">
      <div>
        <Breadcrumbs items={[{ label: `GATE ${branch} Dashboard` }]} />
        <div className="mt-2">
          <BranchSwitcher label="Switch Branch Dashboard:" />
        </div>
      </div>

      {/* Branch Hero Banner */}
      <div className="rounded-3xl p-6 md:p-8 bg-gradient-to-r from-blue-50/80 via-white to-purple-50/70 border border-slate-200 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blue" size="sm">
                GATE {branchMeta.code}
              </Badge>
              <Badge variant="purple" size="sm">
                {branchMeta.shortName} Workspace
              </Badge>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              GATE {branchMeta.code}: {branchMeta.name}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {branchMeta.tagline}. Everything on this dashboard—subjects, syllabus, PYQs,
              practice, and mock tests—is scoped to GATE {branch}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href={branchHref("/syllabus")}>
              <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Explore {branch} Syllabus
              </Button>
            </Link>
            <Link href={branchHref("/mock-tests")}>
              <Button variant="secondary" size="md">
                {branch} Mock Tests
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Branch Module Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label={`${branch} Syllabus Subjects`}
          value={loading ? "—" : stats?.total_subjects ?? branchSubjects.length}
          description={`${stats?.total_topics ?? 0} total syllabus topics`}
          icon={<Compass className="w-5 h-5 text-[#7C3AED]" />}
        />
        <StatCard
          label="Question Bank & PYQs"
          value={loading ? "—" : stats?.total_questions ?? 0}
          description={`${stats?.total_pyqs ?? 0} verified past questions`}
          icon={<CheckSquare className="w-5 h-5 text-[#2563EB]" />}
        />
        <StatCard
          label="Available Mock Tests"
          value={loading ? "—" : stats?.total_mock_tests ?? 0}
          description={`Scoped to GATE ${branch}`}
          icon={<FileCheck2 className="w-5 h-5 text-emerald-600" />}
        />
        <StatCard
          label="Practice Accuracy"
          value={overview ? `${overview.accuracy_percentage}%` : "0%"}
          description={`${overview?.total_questions_attempted ?? 0} questions solved`}
          icon={<Target className="w-5 h-5 text-amber-600" />}
        />
      </div>

      {/* Core Navigation Actions for Selected Branch */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href={branchHref("/syllabus")}
          className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <BookOpen className="w-5 h-5 text-[#2563EB] mb-3" />
          <h2 className="text-sm font-bold text-slate-900">1. {branch} Syllabus</h2>
          <p className="text-xs text-slate-600 mt-1">
            Official units, topic weightage & guided completion tracking.
          </p>
        </Link>
        <Link
          href={branchHref("/subjects")}
          className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <Layers className="w-5 h-5 text-[#7C3AED] mb-3" />
          <h2 className="text-sm font-bold text-slate-900">2. {branch} Subjects</h2>
          <p className="text-xs text-slate-600 mt-1">
            Subject pages with topic lists, notes, PYQs & resources.
          </p>
        </Link>
        <Link
          href={branchHref("/pyq")}
          className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <History className="w-5 h-5 text-[#2563EB] mb-3" />
          <h2 className="text-sm font-bold text-slate-900">3. {branch} PYQ Archive</h2>
          <p className="text-xs text-slate-600 mt-1">
            Filter previous year papers by subject, topic, year & type.
          </p>
        </Link>
        <Link
          href={branchHref("/practice")}
          className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <PenTool className="w-5 h-5 text-[#7C3AED] mb-3" />
          <h2 className="text-sm font-bold text-slate-900">4. {branch} Practice Arena</h2>
          <p className="text-xs text-slate-600 mt-1">
            Targeted MCQ, MSQ & NAT practice with instant evaluation.
          </p>
        </Link>
      </div>

      {/* Branch Subjects List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle>GATE {branch} Core Subjects</CardTitle>
              <CardDescription>
                Open any {branchMeta.shortName} subject to view its syllabus topics, notes, PYQs, and practice set.
              </CardDescription>
            </div>
            <Link href={branchHref("/subjects")} className="text-xs font-semibold text-[#2563EB] hover:underline">
              View All Subjects →
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {branchSubjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {branchSubjects.map((sub) => (
                <Link
                  key={sub.id}
                  href={branchHref(`/subjects/${sub.slug}`)}
                  className="group rounded-2xl border border-slate-200 bg-slate-50/40 hover:bg-white p-4 hover:border-blue-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold text-[#7C3AED]">
                        {sub.topics_count ?? sub.topics?.length ?? 0} Topics
                      </span>
                      <span className="text-slate-500">Module #{sub.order_index}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#2563EB]">
                      {sub.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {sub.description || `Browse notes, PYQs & practice for ${sub.name}.`}
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                    <span>Subject Details</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-slate-500">
              {loading
                ? `Loading GATE ${branch} subjects...`
                : `No subjects published yet for GATE ${branch}. Check Syllabus or try CS / DA / EC.`}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommended Next Topic & Progress Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 md:p-8 rounded-3xl bg-white border border-slate-200 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant="blue" size="sm">
                Recommended Study Action ({branch})
              </Badge>
              <span className="text-xs text-slate-500 font-medium">
                {overview ? `${overview.completed_topics_count}/${overview.total_topics_count} Topics Done` : "Guided Flow"}
              </span>
            </div>

            {primaryRecommendation ? (
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-slate-900">
                  Focus Next: {primaryRecommendation.topic_name}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {primaryRecommendation.reason} ({primaryRecommendation.subject_name})
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-slate-900">
                  Start Your GATE {branch} Subject Journey
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Open the {branch} Syllabus to study concept notes, solve topic-wise PYQs, and unlock
                  adaptive weak/strong topic recommendations.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5 text-[#7C3AED]" />
                Structured Self-Paced Flow
              </span>
              <span>•</span>
              <Link href={branchHref("/analytics")} className="text-[#2563EB] font-semibold hover:underline">
                View Full Analytics
              </Link>
            </div>

            <Link
              href={
                primaryRecommendation
                  ? branchHref("/practice", { subject: primaryRecommendation.subject_slug })
                  : branchHref("/syllabus")
              }
            >
              <Button size="sm" variant="primary" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                {primaryRecommendation ? "Practice Topic" : `Open ${branch} Syllabus`}
              </Button>
            </Link>
          </div>
        </div>

        {/* Preparation Progress Gauge */}
        <div className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200 flex flex-col items-center justify-center text-center space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            GATE {branch} Syllabus Mastery
          </h3>

          <ProgressRing
            progress={overview ? overview.syllabus_progress_percentage : 0}
            size={136}
            strokeWidth={12}
            label={`${overview ? overview.syllabus_progress_percentage : 0}%`}
            subtitle="Completed"
          />

          <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
            Progress updates automatically as you mark syllabus topics complete and solve questions.
          </p>
        </div>
      </div>

      {/* Weak & Strong Topics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <CardTitle>Focus Areas (Weak Topics)</CardTitle>
              </div>
              <Badge variant={weakTopics.length > 0 ? "destructive" : "outline"} size="sm">
                {weakTopics.length} Flagged
              </Badge>
            </div>
            <CardDescription>
              Topics in GATE {branch} where accuracy falls below 55%.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {weakTopics.length > 0 ? (
              <div className="space-y-2.5">
                {weakTopics.map((wt) => (
                  <Link
                    key={wt.topic_id}
                    href={branchHref("/practice", { subject: wt.subject_slug })}
                    className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 flex items-center justify-between text-xs hover:bg-rose-50 transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{wt.topic_name}</p>
                      <p className="text-[11px] text-slate-500">{wt.subject_name}</p>
                    </div>
                    <span className="font-mono font-bold text-rose-600">{wt.accuracy}% acc</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-6 px-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                Solve practice questions or mock tests in GATE {branch} to surface weak areas here.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <Award className="w-4 h-4" />
                </div>
                <CardTitle>Mastered Areas (Strong Topics)</CardTitle>
              </div>
              <Badge variant={strongTopics.length > 0 ? "success" : "outline"} size="sm">
                {strongTopics.length} Mastered
              </Badge>
            </div>
            <CardDescription>
              High-accuracy topics ready for full-length GATE {branch} mock revision.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {strongTopics.length > 0 ? (
              <div className="space-y-2.5">
                {strongTopics.map((st) => (
                  <div
                    key={st.topic_id}
                    className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{st.topic_name}</p>
                      <p className="text-[11px] text-slate-500">{st.subject_name}</p>
                    </div>
                    <span className="font-mono font-bold text-emerald-600">{st.accuracy}% acc</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 px-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                Topics with high accuracy across GATE {branch} attempts will appear here automatically.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
