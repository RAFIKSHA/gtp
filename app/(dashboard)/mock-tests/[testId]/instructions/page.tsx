"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  FileCheck2,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Play,
  CheckCircle2,
} from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useBranch } from "@/context/BranchContext";
import { apiClient } from "@/lib/api/client";
import type { MockTestItem } from "@/types/mockTest";

export default function MockTestInstructionsPage({
  params,
}: {
  params: Promise<{ testId: string }>;
}) {
  const { testId } = use(params);
  const { branch, branchHref } = useBranch();
  const [test, setTest] = useState<MockTestItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiClient<MockTestItem>(`/api/v1/mock-tests/by-id/${testId}/`, {
      cache: "no-store",
    })
      .then((data) => {
        if (active) setTest(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Mock test not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [testId]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
        <p className="text-xs font-medium">Loading GATE examination instructions...</p>
      </div>
    );
  }

  if (error || !test) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Mock Test Not Found</h1>
        <p className="text-sm text-slate-600">{error || "Unable to load test details."}</p>
        <Link href={branchHref("/mock-tests")}>
          <Button variant="primary" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Mock Tests
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <Breadcrumbs
        items={[
          { label: `GATE ${branch}`, href: branchHref("/dashboard") },
          { label: "Mock Tests", href: branchHref("/mock-tests") },
          { label: test.title },
          { label: "Instructions" },
        ]}
      />

      <div className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blue" size="sm">
                {test.test_type}
              </Badge>
              <Badge variant="purple" size="sm">
                GATE {branch} Examination
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{test.title}</h1>
            <p className="text-sm text-slate-600">
              {test.instructions ||
                "Read the official examination instructions carefully before launching the timer."}
            </p>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200">
            <span className="text-xs text-slate-500 block">Duration</span>
            <span className="text-lg font-bold text-[#2563EB] flex items-center gap-1.5 mt-1">
              <Clock className="w-4 h-4" /> {test.duration_minutes} Mins
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200">
            <span className="text-xs text-slate-500 block">Total Questions</span>
            <span className="text-lg font-bold text-[#7C3AED] flex items-center gap-1.5 mt-1">
              <FileCheck2 className="w-4 h-4" /> {test.total_questions}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Maximum Marks</span>
            <span className="text-lg font-bold text-slate-900 mt-1 block">
              {test.total_marks} Marks
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 block">Qualifying Cutoff</span>
            <span className="text-lg font-bold text-emerald-700 mt-1 block">
              {test.passing_marks} Marks
            </span>
          </div>
        </div>

        {/* General & Marking Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="w-5 h-5 text-[#2563EB]" />
              <span>General Examination & Marking Scheme</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-700 leading-relaxed">
            <ul className="list-disc pl-5 space-y-2">
              <li>
                The countdown clock starts as soon as you enter the exam room and auto-saves your
                responses every 25 seconds.
              </li>
              <li>
                <strong>Multiple Choice Questions (MCQ):</strong> Carry +1 or +2 marks for correct
                answers, with standard GATE negative marking (-0.33 for 1-mark and -0.66 for 2-mark
                questions).
              </li>
              <li>
                <strong>Multiple Select Questions (MSQ) & Numerical Answer Type (NAT):</strong>{" "}
                Carry zero negative marking for incorrect attempts.
              </li>
              <li>
                Use the right-hand <strong>Question Palette</strong> to jump directly to any
                question, flag questions for review, or clear an option.
              </li>
              <li>
                Upon submission, you receive an instant scorecard with accuracy metrics and full
                step-by-step solutions.
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Palette Legend */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Question Palette Status Indicators
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
            <span className="inline-flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-emerald-500 text-white inline-flex items-center justify-center font-bold">
                1
              </span>
              Answered
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-amber-500 text-white inline-flex items-center justify-center font-bold">
                2
              </span>
              Marked for Review
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-white border border-slate-300 text-slate-700 inline-flex items-center justify-center font-bold">
                3
              </span>
              Not Visited / Unanswered
            </span>
          </div>
        </div>

        {/* Ready Declaration & Actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="w-4 h-4 accent-[#2563EB]"
            />
            <span>I have read and understood the GATE exam instructions.</span>
          </label>

          <div className="flex items-center gap-3">
            <Link href={branchHref("/mock-tests")}>
              <Button variant="secondary" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back to Tests
              </Button>
            </Link>
            <Link
              href={confirmed ? branchHref(`/mock-tests/${test.id}`) : "#"}
              aria-disabled={!confirmed}
              className={!confirmed ? "pointer-events-none opacity-50" : ""}
            >
              <Button
                variant="primary"
                size="md"
                leftIcon={<Play className="w-4 h-4" />}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Start Examination
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
