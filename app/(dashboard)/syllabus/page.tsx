"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ArrowRight,
  Search,
  Loader2,
  FileText,
  History,
  PenTool,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { BranchSwitcher } from "@/components/navigation/BranchSwitcher";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useBranch } from "@/context/BranchContext";
import { fetchSubjects, toggleTopicCompletion } from "@/lib/api/questions";
import type { SubjectItem } from "@/types/question";

export default function SyllabusPage() {
  const { branch, branchMeta, branchHref } = useBranch();
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchSubjects(branch, branchMeta.backendBranchCode)
      .then((data) => {
        if (!active) return;
        setSubjects(data || []);
        const initExpanded: Record<number, boolean> = {};
        (data || []).slice(0, 3).forEach((s) => {
          initExpanded[s.id] = true;
        });
        setExpanded(initExpanded);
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

  const filteredSubjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q) ||
        (s.topics || []).some((t) => t.name.toLowerCase().includes(q))
    );
  }, [subjects, search]);

  const totalTopics = useMemo(
    () => subjects.reduce((acc, s) => acc + (s.topics?.length || s.topics_count || 0), 0),
    [subjects]
  );
  const completedTopics = useMemo(
    () =>
      subjects.reduce(
        (acc, s) => acc + (s.topics || []).filter((t) => t.is_completed).length,
        0
      ),
    [subjects]
  );
  const pct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const handleToggleTopic = async (topicId: number) => {
    try {
      const res = await toggleTopicCompletion(topicId);
      setSubjects((prev) =>
        prev.map((subj) => ({
          ...subj,
          topics: subj.topics.map((t) =>
            t.id === topicId ? { ...t, is_completed: res.is_completed } : t
          ),
        }))
      );
    } catch {
      // Ignore transient errors
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <Breadcrumbs
          items={[
            { label: `GATE ${branch}`, href: branchHref("/dashboard") },
            { label: "Official Syllabus" },
          ]}
        />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mt-2 pb-5 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                GATE {branch} Official Syllabus
              </h1>
              <Badge variant="blue" size="sm">
                {branchMeta.shortName}
              </Badge>
            </div>
            <p className="text-sm text-slate-600 mt-1">
              Complete unit-by-unit syllabus strictly scoped to GATE {branchMeta.name}. Track
              completed topics and jump straight to notes, PYQs, or practice sets.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-right">
              <span className="text-[11px] font-semibold text-slate-500 block">
                {branch} Progress
              </span>
              <span className="text-sm font-bold text-[#2563EB]">
                {completedTopics}/{totalTopics} Topics ({pct}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Switcher & Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
        <BranchSwitcher compact />
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${branch} subjects or topics...`}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
          <p className="text-xs font-medium">Loading GATE {branch} syllabus...</p>
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">
            No matching syllabus subjects found for GATE {branch}
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Try clearing your search filter or switching to CS, DA, or EC where seeded curriculum modules are ready.
          </p>
          <Button variant="secondary" size="sm" onClick={() => setSearch("")}>
            Reset Search
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSubjects.map((subject, idx) => {
            const isOpen = Boolean(expanded[subject.id] || search.trim().length > 0);
            const subjCompleted = (subject.topics || []).filter((t) => t.is_completed).length;
            const subjTotal = subject.topics?.length || subject.topics_count || 0;

            return (
              <section
                key={subject.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm"
              >
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
                  <div
                    onClick={() =>
                      setExpanded((prev) => ({ ...prev, [subject.id]: !isOpen }))
                    }
                    className="flex-1 cursor-pointer space-y-1"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED]">
                        Section {idx + 1}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs font-medium text-slate-500">
                        {subjCompleted}/{subjTotal} Topics Completed
                      </span>
                      <Badge variant="outline" size="sm">
                        Module #{subject.order_index}
                      </Badge>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <span>{subject.name}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </h2>
                    {subject.description && (
                      <p className="text-xs text-slate-600 line-clamp-2">{subject.description}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link href={branchHref(`/subjects/${subject.slug}`)}>
                      <Button variant="primary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                        Subject Details
                      </Button>
                    </Link>
                    <Link href={branchHref("/pyq", { subject: subject.slug })}>
                      <Button variant="secondary" size="sm" leftIcon={<History className="w-3.5 h-3.5" />}>
                        PYQs
                      </Button>
                    </Link>
                    <Link href={branchHref("/practice", { subject: subject.slug })}>
                      <Button variant="ghost" size="sm" leftIcon={<PenTool className="w-3.5 h-3.5" />}>
                        Practice
                      </Button>
                    </Link>
                  </div>
                </div>

                {isOpen && subject.topics && subject.topics.length > 0 && (
                  <div className="border-t border-slate-100 bg-slate-50/50 divide-y divide-slate-100">
                    {subject.topics.map((topic) => (
                      <div
                        key={topic.id}
                        className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => handleToggleTopic(topic.id)}
                            aria-label={`Mark ${topic.name} as complete`}
                            className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors"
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
                              className="text-sm font-semibold text-slate-900 hover:text-[#2563EB] transition-colors"
                            >
                              {topic.order_index}. {topic.name}
                            </Link>
                            {topic.summary && (
                              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                                {topic.summary}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
                          <Link
                            href={branchHref(`/learning-path/${subject.slug}/${topic.slug}`)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#2563EB] text-xs font-semibold hover:bg-blue-100"
                          >
                            <FileText className="w-3 h-3" />
                            Notes
                          </Link>
                          <Link
                            href={branchHref("/pyq", {
                              subject: subject.slug,
                              topic: topic.slug,
                            })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-[#7C3AED] text-xs font-semibold hover:bg-purple-100"
                          >
                            PYQs
                          </Link>
                          <Link
                            href={branchHref("/practice", {
                              subject: subject.slug,
                              topic: topic.slug,
                            })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:border-blue-300"
                          >
                            Practice
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
