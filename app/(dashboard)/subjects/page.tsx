"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Loader2, ArrowRight, BookOpen, History, Layers } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { BranchSwitcher } from "@/components/navigation/BranchSwitcher";
import { useBranch } from "@/context/BranchContext";
import { fetchSubjects } from "@/lib/api/questions";
import type { SubjectItem } from "@/types/question";

export default function SubjectsExplorerPage() {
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
    <div className="space-y-6 pb-12">
      <div>
        <Breadcrumbs
          items={[
            { label: `GATE ${branch}`, href: branchHref("/dashboard") },
            { label: "Subjects" },
          ]}
        />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                GATE {branch} Subjects Explorer
              </h1>
              <Badge variant="blue" size="sm">
                {subjects.length} Subjects
              </Badge>
            </div>
            <p className="text-sm text-slate-600 mt-1">
              Strictly scoped curriculum subjects for GATE {branchMeta.name}. Select any subject for
              detailed topics, PYQs, and study guides.
            </p>
          </div>
          <Link href={branchHref("/syllabus")}>
            <Button variant="secondary" size="sm" leftIcon={<BookOpen className="w-4 h-4" />}>
              Full {branch} Syllabus
            </Button>
          </Link>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <BranchSwitcher />
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
          <p className="text-xs text-slate-500">Loading GATE {branch} subjects...</p>
        </div>
      ) : subjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">
            No subjects available yet for GATE {branch}.
          </p>
          <p className="text-xs text-slate-500">
            Switch to another GATE paper above or explore available mock tests and resources.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {subjects.map((subj, idx) => (
            <div
              key={subj.id}
              className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#7C3AED] uppercase tracking-wider">
                    Subject {idx + 1} of {subjects.length}
                  </span>
                  <Badge variant="outline" size="sm">
                    <Layers className="w-3 h-3 mr-1" />
                    {subj.topics_count ?? subj.topics?.length ?? 0} Topics
                  </Badge>
                </div>

                <Link href={branchHref(`/subjects/${subj.slug}`)} className="block group">
                  <h2 className="font-bold text-lg text-slate-900 group-hover:text-[#2563EB] transition-colors">
                    {subj.name}
                  </h2>
                </Link>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {subj.description || `Core GATE ${branch} syllabus subject covering key concepts and PYQs.`}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <Link href={branchHref(`/subjects/${subj.slug}`)}>
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Subject Details
                  </Button>
                </Link>
                <div className="flex items-center gap-1">
                  <Link href={branchHref("/pyq", { subject: subj.slug })}>
                    <Button variant="ghost" size="sm" leftIcon={<History className="w-3.5 h-3.5" />}>
                      PYQs
                    </Button>
                  </Link>
                  <Link href={branchHref("/practice", { subject: subj.slug })}>
                    <Button variant="secondary" size="sm">
                      Practice
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
