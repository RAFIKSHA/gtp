"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileText,
  Loader2,
  History,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { BranchSwitcher } from "@/components/navigation/BranchSwitcher";
import { useBranch } from "@/context/BranchContext";
import { fetchSubjects, toggleTopicCompletion } from "@/lib/api/questions";
import type { SubjectItem } from "@/types/question";

export default function GuidedLearningPage() {
  const { branch, branchMeta, branchHref } = useBranch();
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadSyllabus() {
      setLoading(true);
      try {
        const data = await fetchSubjects(branch, branchMeta.backendBranchCode);
        if (!active) return;
        setSubjects(data);
        setExpandedSubject(data.length > 0 ? data[0].slug : null);
      } catch {
        if (active) setSubjects([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSyllabus();
    return () => {
      active = false;
    };
  }, [branch, branchMeta.backendBranchCode]);

  const handleToggleCompletion = async (topicId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await toggleTopicCompletion(topicId);
      setSubjects((prev) =>
        prev.map((subj) => ({
          ...subj,
          topics: subj.topics.map((top) =>
            top.id === topicId ? { ...top, is_completed: res.is_completed } : top
          ),
        }))
      );
    } catch {
      // Ignore toggle errors
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div>
        <Breadcrumbs
          items={[
            { label: `GATE ${branch}`, href: branchHref("/dashboard") },
            { label: "Guided Learning Path" },
          ]}
        />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mt-2 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                Guided Learning Path
              </h1>
              <Badge variant="purple" size="sm">
                GATE {branch} ({branchMeta.shortName})
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Follow the structured subject sequence for GATE {branch}. Study concept notes, mark
              topics complete, and practice topic PYQs.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href={branchHref("/syllabus")}>
              <Button variant="primary" size="sm" leftIcon={<BookOpen className="w-3.5 h-3.5" />}>
                Official Syllabus
              </Button>
            </Link>
            <Link href={branchHref("/subjects")}>
              <Button variant="secondary" size="sm">
                All Subjects
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <BranchSwitcher />
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
          <p className="text-xs text-slate-500">Loading GATE {branch} learning path...</p>
        </div>
      ) : subjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">
          No syllabus modules published yet for GATE {branch}. Switch branches above to explore available papers.
        </div>
      ) : (
        <div className="space-y-4">
          {subjects.map((subject, index) => {
            const isExpanded = expandedSubject === subject.slug;
            const completedCount = subject.topics.filter((t) => t.is_completed).length;

            return (
              <div
                key={subject.id}
                className="rounded-2xl bg-white border border-slate-200 overflow-hidden transition-all shadow-sm"
              >
                <div
                  onClick={() => setExpandedSubject(isExpanded ? null : subject.slug)}
                  className="p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-[#2563EB] font-bold text-sm shrink-0">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-bold text-base text-slate-900 leading-snug">
                        {subject.name}
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">
                        {subject.description || `${subject.topics.length} Syllabus Topics`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      href={branchHref(`/subjects/${subject.slug}`)}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-semibold text-[#2563EB] hover:underline hidden sm:inline"
                    >
                      Subject Page
                    </Link>
                    <span className="text-xs font-medium text-slate-500 hidden sm:inline">
                      {completedCount} / {subject.topics.length} Complete
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-5 pt-0 border-t border-slate-100 bg-slate-50/50 space-y-3">
                    <div className="py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Syllabus Topics
                    </div>

                    {subject.topics.length === 0 ? (
                      <p className="text-xs text-slate-500 italic">Topics will appear here once published.</p>
                    ) : (
                      <div className="space-y-2">
                        {subject.topics.map((topic) => (
                          <div
                            key={topic.id}
                            className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-blue-300 transition-all"
                          >
                            <div className="flex items-center gap-3">
                              <button
                                onClick={(e) => handleToggleCompletion(topic.id, e)}
                                className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors border ${
                                  topic.is_completed
                                    ? "bg-emerald-500 border-emerald-500 text-white"
                                    : "border-slate-300 text-transparent hover:border-emerald-500"
                                }`}
                                title={topic.is_completed ? "Completed" : "Mark as Completed"}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                              <div>
                                <Link
                                  href={branchHref(`/learning-path/${subject.slug}/${topic.slug}`)}
                                  className="text-xs sm:text-sm font-semibold text-slate-900 hover:text-[#2563EB]"
                                >
                                  {topic.name}
                                </Link>
                                <span className="text-[11px] text-slate-500 block">
                                  {topic.questions_count} Questions Available
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <Link href={branchHref(`/learning-path/${subject.slug}/${topic.slug}`)}>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  leftIcon={<FileText className="w-3.5 h-3.5 text-[#7C3AED]" />}
                                >
                                  Read Notes
                                </Button>
                              </Link>
                              <Link href={branchHref("/pyq", { subject: subject.slug, topic: topic.slug })}>
                                <Button variant="secondary" size="sm" leftIcon={<History className="w-3 h-3" />}>
                                  PYQs
                                </Button>
                              </Link>
                              <Link href={branchHref("/practice", { subject: subject.slug, topic: topic.slug })}>
                                <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3 h-3" />}>
                                  Practice
                                </Button>
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
