"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Eye,
  FileCode2,
  FolderKanban,
  Laptop,
  Lightbulb,
  Loader2,
  Lock,
  Menu,
  Play,
  Search,
  Send,
  Sparkles,
  Target,
  Terminal,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { ModuleCompletionPanel } from "@/components/intern/ModuleCompletionPanel";
import { NumPyVisualDiagrams } from "@/components/intern/NumPyVisualDiagrams";
import { PythonPracticeLab } from "@/components/intern/PythonPracticeLab";
import { FullscreenButton } from "@/components/ui/FullscreenButton";
import { internApiFetch } from "@/lib/intern/api";
import type {
  InternChapterItem,
  InternModuleCurriculum,
  InternScreenshotItem,
  InternStepItem,
} from "@/types/internship";

function StepStatusIcon({ status }: { status: InternStepItem["status"] }) {
  if (status === "approved") {
    return <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />;
  }
  if (status === "pending") {
    return <Clock className="w-4 h-4 text-amber-600 shrink-0" />;
  }
  if (status === "rejected") {
    return <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />;
  }
  if (status === "locked") {
    return <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />;
  }
  return <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED] shrink-0 mx-0.5" />;
}

function StepStatusPill({ status }: { status: InternStepItem["status"] }) {
  const styles: Record<InternStepItem["status"], string> = {
    approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    unlocked: "bg-purple-50 text-[#6D28D9] border-purple-200",
    locked: "bg-slate-100 text-slate-500 border-slate-200",
  };
  const labels: Record<InternStepItem["status"], string> = {
    approved: "Approved · Step Complete",
    pending: "Pending Admin Review",
    rejected: "Rejected · Resubmission Required",
    unlocked: "Unlocked · In Progress",
    locked: "Locked · Complete Previous Step",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold ${styles[status]}`}
    >
      <StepStatusIcon status={status} />
      <span>{labels[status]}</span>
    </span>
  );
}

function PracticeWorkspace() {
  const searchParams = useSearchParams();
  const requestedModuleId = searchParams.get("module");

  const [modules, setModules] = useState<InternModuleCurriculum[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [activeAssessmentChapterId, setActiveAssessmentChapterId] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [zoomedShot, setZoomedShot] = useState<InternScreenshotItem | null>(null);

  // Shared Python Practice Lab sync
  const practiceLabRef = useRef<HTMLDivElement>(null);
  const [labSync, setLabSync] = useState<{ code: string; nonce: number } | null>(null);
  const [reflectionAnswers, setReflectionAnswers] = useState<Record<string, string>>({});

  // Submission state
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadCurriculum = useCallback(
    async (preserveSelection = true) => {
      try {
        const res = await internApiFetch<{ modules: InternModuleCurriculum[] }>(
          "/student/curriculum"
        );
        setModules(res.modules);

        setExpandedModules((prev) => {
          if (Object.keys(prev).length > 0) return prev;
          const next: Record<string, boolean> = {};
          const defaultExpandId = requestedModuleId || res.modules[0]?.id;
          for (const m of res.modules) {
            next[m.id] = m.id === defaultExpandId;
          }
          return next;
        });

        setSelectedStepId((prevId) => {
          if (preserveSelection && prevId) {
            const exists = res.modules.some((m) =>
              m.chapters.some((c) => c.steps.some((s) => s.id === prevId))
            );
            if (exists) return prevId;
          }
          const targetModules = requestedModuleId
            ? res.modules.filter((m) => m.id === requestedModuleId)
            : res.modules;
          const pool = targetModules.length > 0 ? targetModules : res.modules;
          for (const m of pool) {
            for (const c of m.chapters) {
              const activeStep = c.steps.find(
                (s) => s.is_unlocked && s.status !== "approved"
              );
              if (activeStep) return activeStep.id;
            }
          }
          for (const m of pool) {
            for (const c of m.chapters) {
              if (c.steps[0]) return c.steps[0].id;
            }
          }
          return null;
        });
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load curriculum.");
      } finally {
        setLoading(false);
      }
    },
    [requestedModuleId]
  );

  useEffect(() => {
    loadCurriculum(false);
  }, [loadCurriculum]);

  useEffect(() => {
    if (!screenshotFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(screenshotFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [screenshotFile]);

  const flatSteps = useMemo(() => {
    const list: Array<{
      module: InternModuleCurriculum;
      chapter: InternChapterItem;
      step: InternStepItem;
    }> = [];
    for (const m of modules) {
      for (const c of m.chapters) {
        for (const s of c.steps) {
          list.push({ module: m, chapter: c, step: s });
        }
      }
    }
    return list;
  }, [modules]);

  const currentIndex = flatSteps.findIndex((item) => item.step.id === selectedStepId);
  const currentEntry = currentIndex >= 0 ? flatSteps[currentIndex] : flatSteps[0] || null;
  const prevEntry = currentIndex > 0 ? flatSteps[currentIndex - 1] : null;
  const nextEntry =
    currentIndex >= 0 && currentIndex < flatSteps.length - 1
      ? flatSteps[currentIndex + 1]
      : null;

  const assessmentTarget = useMemo(() => {
    if (!activeAssessmentChapterId) return null;
    for (const m of modules) {
      for (let idx = 0; idx < m.chapters.length; idx++) {
        const ch = m.chapters[idx];
        if (ch.id === activeAssessmentChapterId) {
          return {
            module: m,
            chapter: ch,
            nextChapter: m.chapters[idx + 1] || null,
          };
        }
      }
    }
    return null;
  }, [activeAssessmentChapterId, modules]);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return modules;
    return modules
      .map((m) => {
        const modMatch = m.title.toLowerCase().includes(q) || m.track.toLowerCase().includes(q);
        if (modMatch) return m;
        const matchingChapters = m.chapters
          .map((c) => {
            const chMatch = c.title.toLowerCase().includes(q);
            if (chMatch) return c;
            const matchingSteps = c.steps.filter((s) =>
              s.title.toLowerCase().includes(q)
            );
            return matchingSteps.length > 0 ? { ...c, steps: matchingSteps } : null;
          })
          .filter(Boolean) as InternModuleCurriculum["chapters"];
        return matchingChapters.length > 0 ? { ...m, chapters: matchingChapters } : null;
      })
      .filter(Boolean) as InternModuleCurriculum[];
  }, [modules, searchQuery]);

  const handleCopyCode = async (code: string, idx: number) => {
    await navigator.clipboard.writeText(code);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const handleRunInLab = (code: string) => {
    setLabSync({ code, nonce: Date.now() });
    practiceLabRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSelectStep = (stepId: string) => {
    setActiveAssessmentChapterId(null);
    setSelectedStepId(stepId);
    setSubmitMsg(null);
    setScreenshotFile(null);
    setDescription("");
    setLabSync(null);
    setMobileSidebarOpen(false);
  };

  const handleOpenAssessment = (chapterId: string) => {
    setActiveAssessmentChapterId(chapterId);
    setMobileSidebarOpen(false);
  };

  const handleSubmitStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEntry) return;
    setSubmitMsg(null);

    if (!screenshotFile) {
      setSubmitMsg({ type: "err", text: "Please attach a screenshot image (PNG, JPG, or WebP)." });
      return;
    }
    if (!description.trim()) {
      setSubmitMsg({ type: "err", text: "Please describe what you implemented and verified." });
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("screenshot", screenshotFile);
      fd.append("description", description.trim());
      await internApiFetch(`/student/steps/${currentEntry.step.id}/submit`, {
        method: "POST",
        body: fd,
      });
      setScreenshotFile(null);
      setDescription("");
      setSubmitMsg({
        type: "ok",
        text: "Submitted for admin review! Next step will unlock once approved.",
      });
      await loadCurriculum(true);
    } catch (err) {
      setSubmitMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to submit step.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-12 text-sm text-slate-600 bg-white">
        <Loader2 className="w-5 h-5 animate-spin text-[#7C3AED] mr-2" />
        Loading Practice Portal...
      </div>
    );
  }

  if (error || !currentEntry) {
    return (
      <div className="max-w-3xl mx-auto p-6 mt-8 bg-white rounded-xl border border-slate-200 text-sm text-slate-700">
        {error || "No curriculum modules are published yet."}
      </div>
    );
  }

  const { module: activeModule, chapter: activeChapter, step } = currentEntry;
  const lessonData = step.lesson_data || {};
  const canSubmit =
    step.is_unlocked && step.status !== "approved" && step.status !== "pending";

  const hasCurrentChapterAssessment = Boolean(
    activeChapter.assessment_data &&
      ((activeChapter.assessment_data.mcqs?.length || 0) > 0 ||
        (activeChapter.assessment_data.coding_challenges?.length || 0) > 0)
  );
  const isLastStepInActiveChapter =
    activeChapter.steps[activeChapter.steps.length - 1]?.id === step.id;

  // Initial starter code for the shared Practice Lab on this step
  const defaultLabCode =
    lessonData.practice_activities?.find((a) => a.starter_code)?.starter_code ||
    step.code_snippets?.find((s) => s.language === "python")?.code ||
    "import numpy as np\n\nprint(np.__version__)\n";

  const sidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="p-3.5 border-b border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
            <FolderKanban className="w-4 h-4 text-[#7C3AED]" />
            <span>Learning Curriculum</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden p-1 rounded text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subjects, modules, steps..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-[#7C3AED]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {filteredModules.map((mod) => {
          const isOpen = searchQuery.trim() ? true : (expandedModules[mod.id] ?? false);
          return (
            <div key={mod.id} className="rounded-lg border border-slate-200 overflow-hidden bg-white">
              <button
                type="button"
                onClick={() =>
                  setExpandedModules((prev) => ({ ...prev, [mod.id]: !isOpen }))
                }
                className="w-full px-3 py-2.5 bg-slate-50 hover:bg-purple-50/40 flex items-start justify-between gap-2 text-left transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 leading-snug">
                    {mod.title}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {mod.completed_steps}/{mod.total_steps} completed ({mod.progress_percentage}%)
                  </p>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 mt-0.5 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="divide-y divide-slate-100">
                  {mod.chapters.map((ch) => {
                    const hasQuiz = Boolean(
                      ch.assessment_data &&
                        ((ch.assessment_data.mcqs?.length || 0) > 0 ||
                          (ch.assessment_data.coding_challenges?.length || 0) > 0)
                    );
                    const isAssessmentSelected = activeAssessmentChapterId === ch.id;
                    return (
                      <div key={ch.id} className="py-2">
                        <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {ch.title}
                        </div>
                        <div className="mt-1 space-y-0.5 px-1.5">
                          {ch.steps.map((st) => {
                            const isSelected = !activeAssessmentChapterId && st.id === step.id;
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => handleSelectStep(st.id)}
                                className={`w-full px-2.5 py-2 rounded-md text-left flex items-start gap-2 text-xs transition-colors cursor-pointer ${
                                  isSelected
                                    ? "bg-purple-50 text-[#6D28D9] font-semibold border border-purple-200"
                                    : st.is_unlocked
                                    ? "text-slate-700 hover:bg-slate-50"
                                    : "text-slate-400 hover:bg-slate-50/70"
                                }`}
                              >
                                <span className="mt-0.5">
                                  <StepStatusIcon status={st.status} />
                                </span>
                                <span className="flex-1 leading-snug">
                                  Step {st.order_index}: {st.title}
                                </span>
                              </button>
                            );
                          })}

                          {hasQuiz && (
                            <button
                              type="button"
                              onClick={() => handleOpenAssessment(ch.id)}
                              className={`w-full mt-1 px-2.5 py-2 rounded-md text-left flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                                isAssessmentSelected
                                  ? "bg-[#7C3AED] text-white font-semibold"
                                  : "bg-purple-50/60 text-[#6D28D9] hover:bg-purple-100/70 font-medium"
                              }`}
                            >
                              <Trophy className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">Quiz & Coding Lab</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white">
      {/* Sub-toolbar */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Menu className="w-4 h-4" />
            <span>Curriculum</span>
          </button>
          <div className="text-xs text-slate-500 truncate">
            <span className="font-semibold text-slate-800">
              {assessmentTarget ? assessmentTarget.module.title : activeModule.title}
            </span>
            <span className="mx-1.5">/</span>
            <span>
              {assessmentTarget ? assessmentTarget.chapter.title : activeChapter.title}
            </span>
            <span className="mx-1.5">/</span>
            <span className="font-semibold text-[#7C3AED]">
              {assessmentTarget ? "Completion & Quiz" : `Step ${step.order_index}`}
            </span>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-xs text-slate-600 shrink-0">
          <span>
            Module Progress:{" "}
            <strong className="text-slate-900">
              {activeModule.completed_steps}/{activeModule.total_steps}
            </strong>
          </span>
          <div className="w-24 h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-[#7C3AED]"
              style={{ width: `${activeModule.progress_percentage}%` }}
            />
          </div>
          <FullscreenButton showLabel />
        </div>
      </div>

      {/* Three-Pane Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        <aside className="hidden lg:block w-[290px] xl:w-[310px] shrink-0">
          <div className="sticky top-14 h-[calc(100vh-3.5rem)]">{sidebarBody}</div>
        </aside>

        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/50"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative w-80 max-w-[85vw] h-full z-10">{sidebarBody}</div>
          </div>
        )}

        {/* Center Main Learning Area */}
        <div className="flex-1 min-w-0 bg-slate-50/50 flex flex-col xl:flex-row">
          <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
            {assessmentTarget ? (
              <ModuleCompletionPanel
                chapter={assessmentTarget.chapter}
                onSaved={() => loadCurriculum(true)}
                onContinueNextModule={
                  assessmentTarget.nextChapter && assessmentTarget.nextChapter.steps[0]
                    ? () => handleSelectStep(assessmentTarget.nextChapter!.steps[0].id)
                    : undefined
                }
              />
            ) : (
              <>
                {/* 1. Step Title Header */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <StepStatusPill status={step.status} />
                    <div className="flex items-center gap-2">
                      {hasCurrentChapterAssessment && (
                        <button
                          type="button"
                          onClick={() => handleOpenAssessment(activeChapter.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-purple-200 bg-purple-50 text-[#6D28D9] hover:bg-purple-100 text-xs font-semibold cursor-pointer"
                        >
                          <Trophy className="w-3.5 h-3.5" />
                          <span>Module Quiz & Lab</span>
                        </button>
                      )}
                      <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                        +{step.points_reward} Points
                      </span>
                    </div>
                  </div>

                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    Step {step.order_index}: {step.title}
                  </h1>

                  {!step.is_unlocked && (
                    <div className="p-3.5 rounded-lg bg-slate-100 border border-slate-300 flex items-start gap-2.5 text-xs text-slate-700">
                      <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-900">This step is currently locked</p>
                        <p className="mt-0.5">
                          Complete the previous step and wait for administrator approval on your screenshot submission to unlock this step.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {step.is_unlocked && (
                  <>
                    {/* 2. Learning Objective */}
                    <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                        <Target className="w-4 h-4" />
                        <span>Learning Objective</span>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {step.learning_objective}
                      </p>
                    </section>

                    {/* 3. Simple Explanation */}
                    {(lessonData.simple_explanation?.length || step.practical_instructions) && (
                      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                          <BookOpen className="w-4 h-4 text-[#7C3AED]" />
                          <span>Concept Explanation</span>
                        </div>
                        {lessonData.simple_explanation && lessonData.simple_explanation.length > 0 ? (
                          <div className="space-y-2.5">
                            {lessonData.simple_explanation.map((para, idx) => (
                              <p key={idx} className="text-sm text-slate-700 leading-relaxed">
                                {para}
                              </p>
                            ))}
                          </div>
                        ) : null}
                        {step.practical_instructions && (
                          <div className="pt-2 border-t border-slate-100">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                              Practical Instructions
                            </p>
                            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                              {step.practical_instructions}
                            </p>
                          </div>
                        )}
                      </section>
                    )}

                    {/* 4. Real-World Example */}
                    {lessonData.real_world_example && (
                      <section className="bg-purple-50/40 rounded-xl border border-purple-200 p-5 sm:p-6 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
                          <Sparkles className="w-4 h-4" />
                          <span>{lessonData.real_world_example.title}</span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {lessonData.real_world_example.scenario}
                        </p>
                        {lessonData.real_world_example.code && (
                          <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
                            <code>{lessonData.real_world_example.code}</code>
                          </pre>
                        )}
                        {lessonData.real_world_example.output && (
                          <div className="text-xs font-mono text-emerald-700 bg-white border border-emerald-200 rounded px-3 py-2">
                            Output: {lessonData.real_world_example.output}
                          </div>
                        )}
                      </section>
                    )}

                    {/* 5. Visual Explanation / Diagram */}
                    {lessonData.visual_diagram && (
                      <NumPyVisualDiagrams diagram={lessonData.visual_diagram} />
                    )}

                    {/* Comparison Table (if present) */}
                    {lessonData.comparison_table && (
                      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                          <h2 className="text-sm font-bold text-slate-900">
                            Feature Comparison
                          </h2>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                              <tr>
                                {lessonData.comparison_table.headers.map((h, i) => (
                                  <th key={i} className="px-4 py-3">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {lessonData.comparison_table.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-slate-50">
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={`px-4 py-3 ${
                                        cIdx === 0
                                          ? "font-semibold text-slate-900"
                                          : "text-slate-700"
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>
                    )}

                    {/* Admin-Configured Screenshots Gallery */}
                    {lessonData.screenshots && lessonData.screenshots.length > 0 && (
                      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
                        <h2 className="text-sm font-bold text-slate-900">
                          Visual Walkthrough Screenshots
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {lessonData.screenshots.map((shot, sIdx) => (
                            <div
                              key={sIdx}
                              className="rounded-lg border border-slate-200 overflow-hidden bg-slate-50"
                            >
                              <button
                                type="button"
                                onClick={() => setZoomedShot(shot)}
                                className="group relative block w-full bg-white cursor-pointer"
                              >
                                <img
                                  src={shot.url}
                                  alt={shot.title}
                                  className="w-full h-48 object-contain"
                                />
                                <span className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5">
                                  <Eye className="w-4 h-4" /> Zoom Screenshot
                                </span>
                              </button>
                              <div className="p-3 space-y-1 border-t border-slate-200">
                                <p className="text-xs font-bold text-slate-900">{shot.title}</p>
                                <p className="text-[11px] text-slate-600">{shot.caption}</p>
                                {shot.annotation && (
                                  <p className="text-[11px] font-semibold text-[#7C3AED]">
                                    Note: {shot.annotation}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* 6. Code Examples (Copy ONLY code, Run in shared sandbox, Expected Output, Explanation) */}
                    {step.code_snippets && step.code_snippets.length > 0 && (
                      <section className="space-y-4">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                          <Code2 className="w-4 h-4 text-[#7C3AED]" />
                          <span>Code Examples</span>
                        </div>

                        {step.code_snippets.map((snippet, idx) => {
                          const canRun =
                            snippet.runnable !== false &&
                            snippet.language.toLowerCase() === "python";
                          return (
                            <div
                              key={idx}
                              className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm"
                            >
                              <div className="px-4 py-2.5 bg-slate-900 text-slate-100 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2 min-w-0">
                                  <FileCode2 className="w-4 h-4 text-purple-400 shrink-0" />
                                  <span className="text-xs font-semibold text-white truncate">
                                    {snippet.title}
                                  </span>
                                  {snippet.filename && (
                                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-mono text-slate-300">
                                      {snippet.filename}
                                    </span>
                                  )}
                                  <span className="px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-700/50 text-[10px] font-semibold uppercase">
                                    {snippet.language}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleCopyCode(snippet.code, idx)}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-xs font-medium text-white transition-colors cursor-pointer"
                                  >
                                    {copiedIdx === idx ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                                        <span>Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5" />
                                        <span>Copy Code</span>
                                      </>
                                    )}
                                  </button>

                                  {canRun && (
                                    <button
                                      type="button"
                                      onClick={() => handleRunInLab(snippet.code)}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white transition-colors cursor-pointer"
                                    >
                                      <Play className="w-3.5 h-3.5" />
                                      <span>Run Code</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              <pre className="p-4 bg-[#0F172A] text-xs sm:text-[13px] font-mono overflow-x-auto leading-relaxed text-slate-100">
                                <code>{snippet.code}</code>
                              </pre>

                              {(snippet.expected_output || snippet.explanation) && (
                                <div className="p-4 bg-white border-t border-slate-200 space-y-2.5">
                                  {snippet.expected_output && (
                                    <div>
                                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                        Expected Output
                                      </p>
                                      <pre className="p-2.5 rounded-lg bg-slate-900 text-emerald-300 font-mono text-xs whitespace-pre-wrap">
                                        {snippet.expected_output}
                                      </pre>
                                    </div>
                                  )}
                                  {snippet.explanation && (
                                    <p className="text-xs text-slate-600 leading-relaxed">
                                      <strong className="text-slate-800">Explanation:</strong>{" "}
                                      {snippet.explanation}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </section>
                    )}

                    {/* Step-by-Step Guide */}
                    {step.step_by_step_guide && step.step_by_step_guide.length > 0 && (
                      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3">
                        <h2 className="text-sm font-bold text-slate-900">
                          Step-by-Step Development Guide
                        </h2>
                        <ol className="space-y-2.5">
                          {step.step_by_step_guide.map((guideItem, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-3 text-sm text-slate-700"
                            >
                              <span className="w-6 h-6 rounded-md bg-[#7C3AED] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <span className="leading-relaxed pt-0.5">{guideItem}</span>
                            </li>
                          ))}
                        </ol>
                      </section>
                    )}

                    {/* IDE Instructions */}
                    {step.ide_instructions && (
                      <section className="bg-purple-50/40 rounded-xl border border-purple-200 p-5 space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
                          <Laptop className="w-4 h-4" />
                          <span>VS Code / Google Colab / Antigravity Instructions</span>
                        </div>
                        <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                          {step.ide_instructions}
                        </p>
                      </section>
                    )}

                    {/* 7. Expected Output & 8. Important Notes */}
                    {(step.expected_output || (lessonData.important_notes && lessonData.important_notes.length > 0)) && (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {step.expected_output && (
                          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                              <Terminal className="w-4 h-4 text-[#7C3AED]" />
                              <span>Expected Output</span>
                            </div>
                            <div className="p-3.5 rounded-lg bg-slate-900 text-emerald-300 font-mono text-xs whitespace-pre-wrap leading-relaxed">
                              {step.expected_output}
                            </div>
                          </section>
                        )}

                        {lessonData.important_notes && lessonData.important_notes.length > 0 && (
                          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-2.5">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                              <Lightbulb className="w-4 h-4" />
                              <span>Important Notes</span>
                            </div>
                            <ul className="space-y-1.5 text-xs text-slate-700">
                              {lessonData.important_notes.map((note, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
                                  <span>{note}</span>
                                </li>
                              ))}
                            </ul>
                          </section>
                        )}
                      </div>
                    )}

                    {/* Common Errors */}
                    {step.common_errors && step.common_errors.length > 0 && (
                      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                          <AlertTriangle className="w-4 h-4" />
                          <span>Common Beginner Mistakes & Fixes</span>
                        </div>
                        <div className="space-y-3">
                          {step.common_errors.map((errItem, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5 text-xs"
                            >
                              <p className="font-bold text-red-700 font-mono">{errItem.error}</p>
                              <p className="text-slate-600">
                                <strong className="text-slate-800">Cause:</strong> {errItem.cause}
                              </p>
                              <p className="text-slate-700">
                                <strong className="text-emerald-700">Fix:</strong> {errItem.fix}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* 9. Quick Practice Activities */}
                    {lessonData.practice_activities && lessonData.practice_activities.length > 0 && (
                      <section className="bg-white rounded-xl border border-purple-200 p-5 sm:p-6 space-y-4">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                          <Code2 className="w-4 h-4" />
                          <span>Quick Practice Tasks</span>
                        </div>
                        <div className="space-y-4">
                          {lessonData.practice_activities.map((act) => (
                            <div
                              key={act.id}
                              className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5"
                            >
                              <h3 className="text-xs font-bold text-slate-900">{act.title}</h3>
                              <p className="text-xs text-slate-700">{act.prompt}</p>

                              {act.type === "reflection" ? (
                                <textarea
                                  rows={2}
                                  value={reflectionAnswers[act.id] || ""}
                                  onChange={(e) =>
                                    setReflectionAnswers((p) => ({
                                      ...p,
                                      [act.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Write your short summary here..."
                                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#7C3AED]"
                                />
                              ) : (
                                <div className="flex flex-wrap items-center gap-2">
                                  {act.starter_code && (
                                    <button
                                      type="button"
                                      onClick={() => handleRunInLab(act.starter_code!)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                                    >
                                      <Play className="w-3.5 h-3.5" />
                                      <span>Open in Python Practice Lab</span>
                                    </button>
                                  )}
                                  {act.solution_hint && (
                                    <span className="text-[11px] text-slate-500">
                                      Hint: {act.solution_hint}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* Reusable Shared CodexPetra Python Practice Lab */}
                    <section ref={practiceLabRef}>
                      <PythonPracticeLab
                        title="CodexPetra Interactive Python & NumPy Practice Lab"
                        initialCode={defaultLabCode}
                        expectedOutput={step.expected_output}
                        externalCodeSync={labSync}
                        height={230}
                      />
                    </section>
                  </>
                )}

                {/* 10. Previous and Next Navigation */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={!prevEntry}
                    onClick={() => prevEntry && handleSelectStep(prevEntry.step.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous Step</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {canSubmit && (
                      <a
                        href="#submission-panel"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F3D3E] hover:bg-[#134E4A] text-white text-xs font-semibold"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit for Review</span>
                      </a>
                    )}

                    {isLastStepInActiveChapter && hasCurrentChapterAssessment ? (
                      <button
                        type="button"
                        onClick={() => handleOpenAssessment(activeChapter.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        <span>Complete Quiz & Coding Lab</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!nextEntry || !nextEntry.step.is_unlocked}
                        onClick={() => nextEntry && handleSelectStep(nextEntry.step.id)}
                        title={
                          nextEntry && !nextEntry.step.is_unlocked
                            ? "Unlocks after admin approves current step"
                            : undefined
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-45 text-xs font-semibold text-slate-800 cursor-pointer disabled:cursor-not-allowed"
                      >
                        {nextEntry && !nextEntry.step.is_unlocked && (
                          <Lock className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        <span>Next Step</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Contextual Panel: Screenshot Evidence Submission */}
          {!assessmentTarget && (
            <aside
              id="submission-panel"
              className="w-full xl:w-[350px] shrink-0 border-t xl:border-t-0 xl:border-l border-slate-200 bg-white p-5 space-y-5"
            >
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Verification & Screenshot Submission
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submit screenshot proof of your output to unlock the next step after admin review.
                </p>
              </div>

              {step.latest_submission && (
                <div
                  className={`p-3.5 rounded-lg border text-xs space-y-1.5 ${
                    step.latest_submission.status === "approved"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : step.latest_submission.status === "rejected"
                      ? "bg-red-50 border-red-200 text-red-800"
                      : "bg-amber-50 border-amber-200 text-amber-800"
                  }`}
                >
                  <div className="font-bold uppercase tracking-wider text-[11px]">
                    Latest Status: {step.latest_submission.status}
                  </div>
                  {step.latest_submission.admin_feedback && (
                    <p className="leading-relaxed">
                      <strong>Admin Feedback:</strong> {step.latest_submission.admin_feedback}
                    </p>
                  )}
                  <p className="text-[11px] opacity-80">
                    Submitted {new Date(step.latest_submission.submitted_at).toLocaleString()}
                  </p>
                </div>
              )}

              {canSubmit ? (
                <form onSubmit={handleSubmitStep} className="space-y-4">
                  {submitMsg && (
                    <div
                      className={`p-3 rounded-lg border text-xs ${
                        submitMsg.type === "ok"
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                          : "bg-red-50 border-red-200 text-red-700"
                      }`}
                    >
                      {submitMsg.text}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Screenshot Evidence (PNG / JPG / WebP)
                    </label>
                    <label className="flex flex-col items-center justify-center p-4 rounded-lg border-2 border-dashed border-slate-300 hover:border-[#7C3AED] bg-slate-50 cursor-pointer text-center transition-colors">
                      <Upload className="w-5 h-5 text-[#7C3AED] mb-1.5" />
                      <span className="text-xs font-semibold text-slate-700">
                        {screenshotFile ? screenshotFile.name : "Click to upload screenshot"}
                      </span>
                      <span className="text-[11px] text-slate-500 mt-0.5">
                        Max size 5 MB
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => setScreenshotFile(e.target.files?.[0] || null)}
                      />
                    </label>
                    {previewUrl && (
                      <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                        <img
                          src={previewUrl}
                          alt="Selected screenshot preview"
                          className="w-full max-h-48 object-contain"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="step-submission-desc"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Implementation Description
                    </label>
                    <textarea
                      id="step-submission-desc"
                      rows={4}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Summarize what you practiced and verified..."
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-[#7C3AED]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>
                          {step.status === "rejected"
                            ? "Resubmit for Review"
                            : "Submit for Review"}
                        </span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  {step.status === "approved"
                    ? "This step has been approved. Proceed to the next step."
                    : step.status === "pending"
                    ? "Your submission is queued for administrator review."
                    : "Complete and obtain approval on the previous step to unlock submission here."}
                </div>
              )}

              {step.submission_history && step.submission_history.length > 0 && (
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Submission History ({step.submission_history.length})
                  </h3>
                  <div className="space-y-3">
                    {step.submission_history.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold capitalize text-slate-800">
                            {sub.status}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {new Date(sub.submitted_at).toLocaleDateString()}
                          </span>
                        </div>
                        <a
                          href={sub.screenshot_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block rounded overflow-hidden border border-slate-200 bg-white"
                        >
                          <img
                            src={sub.screenshot_url}
                            alt="Submitted proof"
                            className="w-full max-h-32 object-cover"
                          />
                        </a>
                        <p className="text-slate-700">{sub.description}</p>
                        {sub.admin_feedback && (
                          <p className="text-[11px] text-slate-600 bg-white border border-slate-200 rounded p-2">
                            <strong>Feedback:</strong> {sub.admin_feedback}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          )}
        </div>
      </div>

      {/* Screenshot Zoom Modal */}
      {zoomedShot && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/80 flex items-center justify-center p-4"
          onClick={() => setZoomedShot(null)}
        >
          <div
            className="bg-white rounded-xl border border-slate-200 max-w-4xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">{zoomedShot.title}</span>
              <button
                type="button"
                onClick={() => setZoomedShot(null)}
                className="p-1 rounded hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-950 flex justify-center">
              <img
                src={zoomedShot.url}
                alt={zoomedShot.title}
                className="max-h-[75vh] object-contain"
              />
            </div>
            <div className="px-4 py-3 bg-white border-t border-slate-200 text-xs text-slate-600">
              {zoomedShot.caption}
              {zoomedShot.annotation && (
                <span className="ml-2 font-semibold text-[#7C3AED]">
                  ({zoomedShot.annotation})
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InternPracticePage() {
  return (
    <InternShell requiredRole="student" fullBleed>
      {() => <PracticeWorkspace />}
    </InternShell>
  );
}
