"use client";

import React from "react";
import Link from "next/link";
import { GraduationCap, BookOpen, History, Timer, ArrowRight, CheckCircle2 } from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { GATE_BRANCHES, useBranch } from "@/context/BranchContext";

export default function AboutPage() {
  const { branch, branchHref } = useBranch();

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <Breadcrumbs items={[{ label: "About CodexPetra GATE" }]} />

      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-blue-50/70 via-white to-purple-50/70 p-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold">
          <GraduationCap className="w-4 h-4" />
          About CodexPetra GATE Portal
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Structured, Open-Access GATE Preparation
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          CodexPetra GATE Portal provides engineering aspirants across six GATE papers (CS, DA,
          EC, EE, ME, and CE) with a clean, distraction-free workspace connecting official
          syllabi, structured concept notes, verified Previous Year Questions, practice problems,
          and timed mock examinations—without paywalls or mandatory login barriers.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link href={`/dashboard?branch=${branch}`}>
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Open GATE {branch} Dashboard
            </Button>
          </Link>
          <Link href={branchHref("/syllabus")}>
            <Button variant="secondary" size="md">
              Browse Syllabus
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-2">
          <BookOpen className="w-6 h-6 text-[#2563EB]" />
          <h2 className="font-bold text-base text-slate-900">Branch-Isolated Syllabi</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every paper maintains its own clean subject, topic, PYQ, and mock test hierarchy with
            zero cross-branch clutter.
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-2">
          <History className="w-6 h-6 text-[#7C3AED]" />
          <h2 className="font-bold text-base text-slate-900">Authentic Question Formats</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Practice MCQ, Multi-Select (MSQ), and Numerical Answer Type (NAT) items with official
            GATE marking rules and derivations.
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-2">
          <Timer className="w-6 h-6 text-[#2563EB]" />
          <h2 className="font-bold text-base text-slate-900">Real Exam Simulation</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Full-length timed tests feature synchronized clocks, question status palettes,
            mark-for-review flags, and instant analytics.
          </p>
        </div>
      </div>

      <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-4">
        <h2 className="font-bold text-lg text-slate-900">Supported GATE Papers</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {GATE_BRANCHES.map((b) => (
            <Link
              key={b.code}
              href={`/dashboard?branch=${b.code}`}
              className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-blue-300 flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                <span className="text-sm font-semibold text-slate-900">{b.name}</span>
              </div>
              <span className="text-xs font-bold text-[#7C3AED]">{b.code}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
