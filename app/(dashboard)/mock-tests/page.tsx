"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileCheck2,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Play,
  Loader2,
  History,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { BranchSwitcher } from "@/components/navigation/BranchSwitcher";
import { useBranch } from "@/context/BranchContext";
import { fetchMockTests } from "@/lib/api/questions";
import type { MockTestItem } from "@/types/mockTest";

const CATEGORIES = [
  { key: "All", label: "All Categories" },
  { key: "Full-Length", label: "Full-Length Mocks" },
  { key: "Sectional", label: "Sectional Tests" },
  { key: "Subject", label: "Subject Tests" },
  { key: "Topic", label: "Topic Drills" },
];

export default function MockTestsPage() {
  const { branch, branchMeta, branchHref } = useBranch();
  const [tests, setTests] = useState<MockTestItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("All");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchMockTests({
      branch,
      type: activeTab !== "All" ? activeTab : undefined,
    })
      .then((data) => {
        if (active) setTests(data || []);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load mock tests");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [branch, activeTab]);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <Breadcrumbs
          items={[
            { label: `GATE ${branch}`, href: branchHref("/dashboard") },
            { label: "Mock Tests" },
          ]}
        />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                GATE {branch} Mock Test Series
              </h1>
              <Badge variant="blue" size="sm">
                {branchMeta.shortName}
              </Badge>
            </div>
            <p className="text-sm text-slate-600 mt-1">
              Select your branch and test category, review GATE instructions, and take timed full-length or subject exams.
            </p>
          </div>
          <Link href={branchHref("/analytics")}>
            <Button variant="secondary" size="sm" leftIcon={<History className="w-4 h-4" />}>
              View Past Results
            </Button>
          </Link>
        </div>
      </div>

      {/* Step 1: Branch Selection */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <BranchSwitcher label="1. Select Branch:" />
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70">
          <span className="text-xs font-semibold text-slate-500 mr-1">2. Test Category:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActiveTab(cat.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                activeTab === cat.key
                  ? "bg-[#7C3AED] text-white border-[#7C3AED] shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:border-purple-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Exam Flow Indicator */}
      <div className="px-4 py-3 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700 flex flex-wrap items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0" />
        <span className="font-semibold text-[#2563EB]">Exam Flow:</span>
        <span>
          Branch Selection ({branch}) → Test Category → Test Instructions → Timed Exam → Submit → Detailed Analysis
        </span>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
          <p className="text-xs text-slate-500">Loading GATE {branch} mock tests...</p>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-2">
          <p className="text-sm font-semibold text-rose-700">{error}</p>
        </div>
      ) : tests.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-3">
          <HelpCircle className="w-10 h-10 text-slate-400 mx-auto" />
          <h2 className="font-bold text-base text-slate-900">
            No {activeTab !== "All" ? activeTab : ""} mock tests published yet for GATE {branch}
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Try choosing &quot;All Categories&quot; or switch to GATE CS / DA / EC to launch seeded examinations.
          </p>
          {activeTab !== "All" && (
            <Button variant="secondary" size="sm" onClick={() => setActiveTab("All")}>
              Show All Categories
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test) => {
            const hasActiveAttempt =
              test.student_attempt && test.student_attempt.status === "in_progress";
            const isCompleted =
              test.student_attempt &&
              (test.student_attempt.status === "submitted" ||
                test.student_attempt.status === "auto_submitted");

            return (
              <div
                key={test.id}
                className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between space-y-5 hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="blue" size="sm">
                      {test.test_type}
                    </Badge>
                    <Badge variant="purple" size="sm">
                      GATE {branch}
                    </Badge>
                  </div>

                  <h2 className="font-bold text-lg text-slate-900 leading-snug">
                    {test.title}
                  </h2>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {test.instructions ||
                      `Official GATE ${branch} simulated examination with live timer, palette & complete analysis.`}
                  </p>

                  <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                        Duration
                      </span>
                      <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                        {test.duration_minutes}m
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                        Questions
                      </span>
                      <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                        <FileCheck2 className="w-3.5 h-3.5 text-[#7C3AED]" />
                        {test.total_questions} Qs
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                        Marks
                      </span>
                      <span className="font-bold text-slate-900 mt-0.5 block">
                        {test.total_marks} Pts
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {isCompleted && test.student_attempt ? (
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={branchHref(`/mock-tests/${test.id}/results`, {
                          attemptId: test.student_attempt.attempt_id,
                        })}
                        className="flex-1"
                      >
                        <Button variant="secondary" size="sm" className="w-full" leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}>
                          View Analysis
                        </Button>
                      </Link>
                      <Link href={branchHref(`/mock-tests/${test.id}/instructions`)}>
                        <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                          Retake
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <Link
                      href={branchHref(
                        hasActiveAttempt
                          ? `/mock-tests/${test.id}`
                          : `/mock-tests/${test.id}/instructions`
                      )}
                      className="block"
                    >
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full"
                        leftIcon={<Play className="w-3.5 h-3.5" />}
                      >
                        {hasActiveAttempt ? "Resume Examination" : "View Instructions & Start"}
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
