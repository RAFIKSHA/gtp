"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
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
  Laptop,
  Lightbulb,
  Loader2,
  Lock,
  Menu,
  Play,
  Send,
  Sparkles,
  Terminal,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import { FlaskScreenWalkthrough } from "@/components/intern/FlaskScreenWalkthrough";
import { ModuleCompletionPanel } from "@/components/intern/ModuleCompletionPanel";
import { NumPyVisualDiagrams } from "@/components/intern/NumPyVisualDiagrams";
import { PythonPracticeLab } from "@/components/intern/PythonPracticeLab";
import { internApiFetch } from "@/lib/intern/api";
import type {
  InternChapterItem,
  InternModuleCurriculum,
  InternScreenshotItem,
  InternStepItem,
  InternUser,
} from "@/types/internship";

type StepTab = "learn" | "example" | "submit";

function StepCircle({
  orderIndex,
  status,
  isSelected,
}: {
  orderIndex: number;
  status: InternStepItem["status"];
  isSelected: boolean;
}) {
  if (status === "approved") {
    return (
      <span
        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold ${
          isSelected
            ? "bg-white text-emerald-700"
            : "bg-emerald-100 text-emerald-700"
        }`}
      >
        <Check className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (status === "locked") {
    return (
      <span className="w-6 h-6 rounded-full border border-stone-300 bg-stone-100 text-zinc-400 flex items-center justify-center shrink-0">
        <Lock className="w-3 h-3" />
      </span>
    );
  }
  return (
    <span
      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold ${
        isSelected
          ? "bg-white text-[#6D28D9]"
          : status === "pending"
          ? "bg-amber-100 text-amber-800 border border-amber-300"
          : status === "rejected"
          ? "bg-red-100 text-red-700 border border-red-300"
          : "border border-stone-300 bg-white text-zinc-600"
      }`}
    >
      {orderIndex}
    </span>
  );
}

export function SyllabusLearningWorkspace({ user }: { user: InternUser }) {
  const searchParams = useSearchParams();
  const requestedModuleId = searchParams.get("module");
  const requestedChapterId = searchParams.get("chapter");

  const [modules, setModules] = useState<InternModuleCurriculum[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [activeAssessmentChapterId, setActiveAssessmentChapterId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<StepTab>("learn");
  const [viewedExampleSteps, setViewedExampleSteps] = useState<Record<string, boolean>>({});
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [copiedCmdIdx, setCopiedCmdIdx] = useState<number | null>(null);
  const [zoomedShot, setZoomedShot] = useState<InternScreenshotItem | null>(null);

  // Shared Python Practice Lab sync
  const practiceLabRef = useRef<HTMLDivElement>(null);
  const [labSync, setLabSync] = useState<{ code: string; nonce: number } | null>(null);
  const [reflectionAnswers, setReflectionAnswers] = useState<Record<string, string>>({});

  // Submission state
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [githubUrl, setGithubUrl] = useState("");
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

        // Determine default subject: requestedModuleId -> NumPy (if unlocked) -> first subject
        const defaultSubject =
          (requestedModuleId && res.modules.find((m) => m.id === requestedModuleId)) ||
          res.modules.find((m) =>
            m.chapters.some((c) => c.slug === "module-01-introduction-to-numpy")
          ) ||
          res.modules[0] ||
          null;

        setSelectedSubjectId((prevSubj) => {
          if (preserveSelection && prevSubj && res.modules.some((m) => m.id === prevSubj)) {
            return prevSubj;
          }
          return defaultSubject?.id || null;
        });

        setSelectedStepId((prevId) => {
          if (preserveSelection && prevId) {
            const exists = res.modules.some((m) =>
              m.chapters.some((c) => c.steps.some((s) => s.id === prevId))
            );
            if (exists) return prevId;
          }
          if (!defaultSubject) return null;
          if (requestedChapterId) {
            const reqCh = defaultSubject.chapters.find((c) => c.id === requestedChapterId);
            const firstOpen =
              reqCh?.steps.find((s) => s.is_unlocked && s.status !== "approved") ||
              reqCh?.steps[0];
            if (firstOpen) return firstOpen.id;
          }
          // Prefer an explicitly unlocked chapter like Module 01: Introduction to NumPy if available
          const richChapter = defaultSubject.chapters.find(
            (c) => c.unlock_steps && c.steps.some((s) => s.is_unlocked && s.status !== "approved")
          );
          if (richChapter) {
            const st = richChapter.steps.find((s) => s.is_unlocked && s.status !== "approved");
            if (st) return st.id;
          }
          for (const ch of defaultSubject.chapters) {
            const st = ch.steps.find((s) => s.is_unlocked && s.status !== "approved");
            if (st) return st.id;
          }
          return defaultSubject.chapters[0]?.steps[0]?.id || null;
        });

        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load curriculum.");
      } finally {
        setLoading(false);
      }
    },
    [requestedModuleId, requestedChapterId]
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

  const activeSubject = useMemo(() => {
    return (
      modules.find((m) => m.id === selectedSubjectId) ||
      modules[0] ||
      null
    );
  }, [modules, selectedSubjectId]);

  const flatSubjectSteps = useMemo(() => {
    if (!activeSubject) return [];
    const list: Array<{
      module: InternModuleCurriculum;
      chapter: InternChapterItem;
      step: InternStepItem;
    }> = [];
    for (const c of activeSubject.chapters) {
      for (const s of c.steps) {
        list.push({ module: activeSubject, chapter: c, step: s });
      }
    }
    return list;
  }, [activeSubject]);

  const currentIndex = flatSubjectSteps.findIndex((item) => item.step.id === selectedStepId);
  const currentEntry =
    currentIndex >= 0 ? flatSubjectSteps[currentIndex] : flatSubjectSteps[0] || null;
  const prevEntry = currentIndex > 0 ? flatSubjectSteps[currentIndex - 1] : null;
  const nextEntry =
    currentIndex >= 0 && currentIndex < flatSubjectSteps.length - 1
      ? flatSubjectSteps[currentIndex + 1]
      : null;

  // Auto-expand the chapter containing the active step
  useEffect(() => {
    if (!currentEntry) return;
    setExpandedChapters((prev) => ({
      ...prev,
      [currentEntry.chapter.id]: true,
    }));
  }, [currentEntry?.chapter.id]);

  const assessmentTarget = useMemo(() => {
    if (!activeAssessmentChapterId || !activeSubject) return null;
    for (let idx = 0; idx < activeSubject.chapters.length; idx++) {
      const ch = activeSubject.chapters[idx];
      if (ch.id === activeAssessmentChapterId) {
        return {
          module: activeSubject,
          chapter: ch,
          nextChapter: activeSubject.chapters[idx + 1] || null,
        };
      }
    }
    return null;
  }, [activeAssessmentChapterId, activeSubject]);

  const handleSelectSubject = (subjId: string) => {
    const target = modules.find((m) => m.id === subjId);
    setSelectedSubjectId(subjId);
    setActiveAssessmentChapterId(null);
    setActiveTab("learn");
    if (target) {
      const preferredCh =
        target.chapters.find((c) => c.unlock_steps && c.steps.length > 0) ||
        target.chapters[0];
      const preferredStep =
        preferredCh?.steps.find((s) => s.is_unlocked && s.status !== "approved") ||
        preferredCh?.steps[0];
      setSelectedStepId(preferredStep?.id || null);
    }
    setMobileSidebarOpen(false);
  };

  const handleSelectStep = (stepId: string, tab: StepTab = "learn") => {
    setActiveAssessmentChapterId(null);
    setSelectedStepId(stepId);
    setActiveTab(tab);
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

  const handleSwitchTab = (tab: StepTab) => {
    setActiveTab(tab);
    if (tab === "example" && currentEntry) {
      setViewedExampleSteps((p) => ({ ...p, [currentEntry.step.id]: true }));
    }
  };

  const handleCopyCode = async (code: string, idx: number) => {
    await navigator.clipboard.writeText(code);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const handleRunInLab = (code: string) => {
    if (currentEntry) {
      setViewedExampleSteps((p) => ({ ...p, [currentEntry.step.id]: true }));
    }
    setActiveTab("example");
    setLabSync({ code, nonce: Date.now() });
    setTimeout(() => {
      practiceLabRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  };

  const handleSubmitStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEntry) return;
    setSubmitMsg(null);

    if (!screenshotFile) {
      setSubmitMsg({
        type: "err",
        text: "Please attach a screenshot image (PNG, JPG, or WebP).",
      });
      return;
    }
    if (!description.trim()) {
      setSubmitMsg({
        type: "err",
        text: "Please describe what you implemented and verified.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("screenshot", screenshotFile);
      fd.append("description", description.trim());
      if (githubUrl.trim()) {
        fd.append("github_url", githubUrl.trim());
      }
      await internApiFetch(`/student/steps/${currentEntry.step.id}/submit`, {
        method: "POST",
        body: fd,
      });
      setScreenshotFile(null);
      setGithubUrl("");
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
      <div className="flex-1 flex items-center justify-center p-12 text-sm text-zinc-600 bg-[#FAF9F7]">
        <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9] mr-2" />
        Loading Learning Syllabus...
      </div>
    );
  }

  if (error || !activeSubject || !currentEntry) {
    return (
      <div className="max-w-3xl mx-auto p-6 mt-8 bg-white rounded-2xl border border-stone-200 text-sm text-zinc-700">
        {error || "No curriculum subjects are currently visible."}
      </div>
    );
  }

  const { chapter: activeChapter, step } = currentEntry;
  const lessonData = step.lesson_data || {};
  const canSubmit =
    step.is_unlocked && step.status !== "approved" && step.status !== "pending";

  const stepIndexInChapter =
    activeChapter.steps.findIndex((s) => s.id === step.id) + 1;
  const hasCurrentChapterAssessment = Boolean(
    activeChapter.assessment_data &&
      ((activeChapter.assessment_data.mcqs?.length || 0) > 0 ||
        (activeChapter.assessment_data.coding_challenges?.length || 0) > 0)
  );
  const isLastStepInActiveChapter =
    activeChapter.steps[activeChapter.steps.length - 1]?.id === step.id;

  const defaultLabCode =
    lessonData.practice_activities?.find((a) => a.starter_code)?.starter_code ||
    step.code_snippets?.find((s) => s.language === "python")?.code ||
    "import numpy as np\n\nprint(np.__version__)\n";

  // Split subject eyebrow ("SUBJECT 03") and clean title ("NumPy")
  const colonIdx = activeSubject.title.indexOf(":");
  const subjectEyebrow =
    colonIdx > 0
      ? activeSubject.title.slice(0, colonIdx).trim()
      : `SUBJECT ${activeSubject.order_index}`;
  const subjectShortTitle =
    colonIdx > 0
      ? activeSubject.title.slice(colonIdx + 1).trim()
      : activeSubject.title;

  const cleanChapterName = activeChapter.title.replace(/^Module\s+\d+:\s*/i, "");

  const hasReadConcept = step.is_unlocked;
  const hasSeenExample =
    Boolean(viewedExampleSteps[step.id]) ||
    step.status === "pending" ||
    step.status === "approved";
  const hasAttachedProof =
    step.status === "pending" || step.status === "approved";

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#F6F4F0] border-r border-stone-200">
      {/* Subject Header & Switcher */}
      <div className="p-5 border-b border-stone-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
            {subjectEyebrow}
          </span>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden p-1 rounded text-zinc-500 hover:bg-stone-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h2 className="font-intern-serif text-2xl font-bold text-zinc-900 leading-tight">
            {subjectShortTitle}
          </h2>
          {activeSubject.scheduled_days && activeSubject.scheduled_days.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {activeSubject.scheduled_days.slice(0, 2).map((sd) => (
                <span
                  key={`${sd.day_number}-${sd.start_time}`}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-100 text-[#5B21B6] text-[10px] font-bold"
                >
                  <Clock className="w-2.5 h-2.5" />
                  Day {String(sd.day_number).padStart(2, "0")}
                  {sd.start_time && sd.end_time ? ` · ${sd.start_time}–${sd.end_time}` : ` · ${sd.learning_duration_minutes}m`}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Switch Subject */}
        <select
          aria-label="Switch Subject"
          value={activeSubject.id}
          onChange={(e) => handleSelectSubject(e.target.value)}
          className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium text-zinc-700 focus:outline-none focus:border-[#6D28D9]"
        >
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs text-zinc-600">
            <span>Progress</span>
            <span className="font-semibold text-zinc-800">
              {activeSubject.completed_steps} of {activeSubject.total_steps}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
            <div
              className="h-full bg-[#6D28D9] rounded-full transition-all"
              style={{ width: `${activeSubject.progress_percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Chapters & Steps Tree */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
        {activeSubject.chapters.map((ch, cIdx) => {
          const isOpen = expandedChapters[ch.id] ?? false;
          const hasQuiz = Boolean(
            ch.assessment_data &&
              ((ch.assessment_data.mcqs?.length || 0) > 0 ||
                (ch.assessment_data.coding_challenges?.length || 0) > 0)
          );
          const isAssessmentSelected = activeAssessmentChapterId === ch.id;
          const chDisplayTitle = `${cIdx + 1}. ${ch.title.replace(/^Module\s+\d+:\s*/i, "")}`;

          return (
            <div key={ch.id} className="space-y-1.5">
              <button
                type="button"
                onClick={() =>
                  setExpandedChapters((prev) => ({ ...prev, [ch.id]: !isOpen }))
                }
                className="w-full px-2 py-1.5 flex items-center justify-between gap-2 text-left text-xs font-bold text-zinc-800 hover:text-[#6D28D9] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] text-zinc-500">
                    {isOpen ? "▼" : "▶"}
                  </span>
                  <span className="truncate">{chDisplayTitle}</span>
                </span>
                {ch.scheduled_days && ch.scheduled_days.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold shrink-0">
                    D{String(ch.scheduled_days[0].day_number).padStart(2, "0")}
                  </span>
                )}
              </button>

              {isOpen && (
                <div className="space-y-1 pl-1">
                  {ch.steps.map((st) => {
                    const isSelected = !activeAssessmentChapterId && st.id === step.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleSelectStep(st.id)}
                        className={`w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#6D28D9] text-white font-semibold shadow-sm"
                            : st.is_unlocked
                            ? "text-zinc-700 hover:bg-stone-200/60"
                            : "text-zinc-400 hover:bg-stone-200/40"
                        }`}
                      >
                        <StepCircle
                          orderIndex={st.order_index}
                          status={st.status}
                          isSelected={isSelected}
                        />
                        <span className="flex-1 leading-snug">{st.title}</span>
                      </button>
                    );
                  })}

                  {hasQuiz && (
                    <button
                      type="button"
                      onClick={() => handleOpenAssessment(ch.id)}
                      className={`w-full mt-2 px-3 py-2.5 rounded-xl border border-dashed text-left flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
                        isAssessmentSelected
                          ? "bg-[#6D28D9] text-white border-[#6D28D9]"
                          : "border-violet-300 bg-violet-50/60 text-[#6D28D9] hover:bg-violet-100/70"
                      }`}
                    >
                      <Trophy className="w-3.5 h-3.5 shrink-0" />
                      <span>Module Quiz & Coding Lab</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex min-h-0 bg-[#FAF9F7] relative">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-[275px] xl:w-[295px] shrink-0">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)]">{sidebarBody}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-zinc-950/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] h-full z-10">{sidebarBody}</div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-10 py-6 space-y-6 max-w-[1220px]">
        {/* Mobile Curriculum Button + Breadcrumb */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-zinc-700"
          >
            <Menu className="w-4 h-4" />
            <span>Modules</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            <span>Learning</span>
            <span>/</span>
            <span>{subjectShortTitle}</span>
            <span>/</span>
            <span>
              {assessmentTarget
                ? assessmentTarget.chapter.title.replace(/^Module\s+\d+:\s*/i, "")
                : cleanChapterName}
            </span>
            <span>/</span>
            <span className="font-semibold text-zinc-900">
              {assessmentTarget ? "Module Quiz & Lab" : `Step ${step.order_index}`}
            </span>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          <div className="bg-white rounded-xl border border-stone-200 px-4 py-3.5">
            <div className="text-[11px] font-medium text-zinc-500">Subject progress</div>
            <div className="text-base font-bold text-zinc-900 mt-1">
              {activeSubject.completed_steps} of {activeSubject.total_steps} steps
            </div>
          </div>
          <div className="bg-white rounded-xl border border-stone-200 px-4 py-3.5">
            <div className="text-[11px] font-medium text-zinc-500">This module</div>
            <div className="text-base font-bold text-zinc-900 mt-1">
              Step {stepIndexInChapter} of {activeChapter.steps.length}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-stone-200 px-4 py-3.5">
            <div className="text-[11px] font-medium text-zinc-500">Points earned</div>
            <div className="text-base font-bold text-zinc-900 mt-1">
              {user.total_points} pts
            </div>
          </div>
          <div className="bg-white rounded-xl border border-stone-200 px-4 py-3.5">
            <div className="text-[11px] font-medium text-zinc-500">Reward for this step</div>
            <div className="text-base font-bold text-[#6D28D9] mt-1">
              +{step.points_reward} pts
            </div>
          </div>
        </div>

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
          <div className="flex flex-col xl:flex-row gap-6 items-start">
            {/* Left/Center Lesson Column */}
            <div className="flex-1 min-w-0 w-full space-y-5">
              {/* Step Title + Objective */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  <span className="font-semibold text-[#6D28D9]">
                    Module {String(activeChapter.order_index).padStart(2, "0")}
                  </span>
                  <span>·</span>
                  <span className="capitalize font-medium">
                    {step.status === "unlocked" ? "Unlocked" : step.status}
                  </span>
                </div>
                <h1 className="font-intern-serif text-3xl sm:text-4xl font-bold text-zinc-900 tracking-tight">
                  {step.title}
                </h1>
                <p className="text-sm text-zinc-600 leading-relaxed max-w-2xl">
                  {step.learning_objective}
                </p>
              </div>

              {!step.is_unlocked ? (
                <div className="bg-white rounded-2xl border border-stone-200 p-6 flex items-start gap-3 text-sm text-zinc-700">
                  <Lock className="w-5 h-5 text-zinc-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-zinc-900">This step is currently locked</p>
                    <p className="text-xs text-zinc-600 mt-1">
                      Complete the previous step and wait for administrator approval on your screenshot submission to unlock this step.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  {/* 3-Tab Segmented Bar: 1. Learn | 2. Example | 3. Submit */}
                  <div className="bg-stone-200/70 p-1 rounded-xl grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: "learn", label: "1. Learn" },
                        { id: "example", label: "2. Example" },
                        { id: "submit", label: "3. Submit" },
                      ] as Array<{ id: StepTab; label: string }>
                    ).map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => handleSwitchTab(tab.id)}
                          className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? "bg-white text-[#6D28D9] shadow-sm"
                              : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* TAB 1: LEARN */}
                  {activeTab === "learn" && (
                    <div className="space-y-5">
                      {(lessonData.project_milestone ||
                        (lessonData.topics_covered && lessonData.topics_covered.length > 0)) && (
                        <div className="bg-violet-50/70 rounded-2xl border border-violet-200 p-4 sm:p-5 space-y-2.5">
                          {lessonData.project_milestone && (
                            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6D28D9]">
                              <Sparkles className="w-4 h-4 shrink-0" />
                              <span>Continuous Project: {lessonData.project_milestone}</span>
                            </div>
                          )}
                          {lessonData.topics_covered && lessonData.topics_covered.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {lessonData.topics_covered.map((t, tIdx) => (
                                <span
                                  key={tIdx}
                                  className="px-2.5 py-1 rounded-lg bg-white border border-violet-200 text-[11px] font-semibold text-zinc-700"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-7 space-y-5">
                        <h2 className="font-intern-serif text-xl font-bold text-zinc-900">
                          The idea
                        </h2>

                        {lessonData.simple_explanation && lessonData.simple_explanation.length > 0 ? (
                          <div className="space-y-3">
                            {lessonData.simple_explanation.map((para, idx) => (
                              <p key={idx} className="text-sm text-zinc-700 leading-relaxed">
                                {para}
                              </p>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
                            {step.practical_instructions}
                          </p>
                        )}

                        {lessonData.visual_diagram && (
                          <NumPyVisualDiagrams
                            diagram={lessonData.visual_diagram}
                            embedded={lessonData.visual_diagram.type === "marks_array"}
                          />
                        )}

                        {lessonData.comparison_table && (
                          <div className="rounded-xl border border-stone-200 overflow-hidden">
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs">
                                <thead className="bg-[#FAF9F7] border-b border-stone-200 text-zinc-800 font-bold">
                                  <tr>
                                    {lessonData.comparison_table.headers.map((h, i) => (
                                      <th key={i} className="px-4 py-3">
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100">
                                  {lessonData.comparison_table.rows.map((row, rIdx) => (
                                    <tr key={rIdx}>
                                      {row.map((cell, cIdx) => (
                                        <td
                                          key={cIdx}
                                          className={`px-4 py-2.5 ${
                                            cIdx === 0
                                              ? "font-semibold text-zinc-900"
                                              : "text-zinc-700"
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
                          </div>
                        )}

                        {lessonData.important_notes && lessonData.important_notes.length > 0 && (
                          <div className="p-4 rounded-xl bg-violet-50/50 border border-violet-200 space-y-2">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#6D28D9]">
                              <Lightbulb className="w-4 h-4" />
                              <span>Key Takeaways</span>
                            </div>
                            <ul className="space-y-1.5 text-xs text-zinc-700">
                              {lessonData.important_notes.map((note, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#6D28D9] shrink-0 mt-0.5" />
                                  <span>{note}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {lessonData.interview_questions && lessonData.interview_questions.length > 0 && (
                          <div className="pt-2 space-y-3">
                            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                              <Sparkles className="w-4 h-4" />
                              <span>Important Interview Questions &amp; Answers</span>
                            </div>
                            <div className="space-y-2.5">
                              {lessonData.interview_questions.map((qa, qIdx) => (
                                <div
                                  key={qIdx}
                                  className="p-4 rounded-xl border border-stone-200 bg-[#FAF9F7] space-y-1.5 text-xs"
                                >
                                  <p className="font-bold text-zinc-900">
                                    Q{qIdx + 1}: {qa.question}
                                  </p>
                                  <p className="text-zinc-700 leading-relaxed">
                                    <strong className="text-[#6D28D9]">Answer:</strong> {qa.answer}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {lessonData.learning_resources && lessonData.learning_resources.length > 0 && (
                          <div className="p-4 rounded-xl border border-stone-200 bg-slate-50 space-y-2">
                            <div className="text-xs font-bold text-zinc-800">Learning Resources</div>
                            <div className="flex flex-wrap gap-2">
                              {lessonData.learning_resources.map((res, rIdx) => (
                                <a
                                  key={rIdx}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:border-[#6D28D9] text-xs font-semibold text-[#6D28D9]"
                                >
                                  <span>{res.title}</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {lessonData.screen_walkthrough && (
                        <FlaskScreenWalkthrough walkthrough={lessonData.screen_walkthrough} />
                      )}

                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          disabled={!prevEntry}
                          onClick={() => prevEntry && handleSelectStep(prevEntry.step.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-40 text-xs font-semibold text-zinc-700 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          <span>Previous</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSwitchTab("example")}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer shadow-sm"
                        >
                          <span>Next</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: EXAMPLE & INTERACTIVE LAB */}
                  {activeTab === "example" && (
                    <div className="space-y-5">
                      {lessonData.real_world_example && (
                        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-3">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                            <Sparkles className="w-4 h-4" />
                            <span>{lessonData.real_world_example.title}</span>
                          </div>
                          <p className="text-sm text-zinc-700 leading-relaxed">
                            {lessonData.real_world_example.scenario}
                          </p>
                          {lessonData.real_world_example.code && (
                            <pre className="p-3.5 rounded-xl bg-[#12131A] text-zinc-100 font-intern-mono text-xs overflow-x-auto leading-relaxed">
                              <code>{lessonData.real_world_example.code}</code>
                            </pre>
                          )}
                          {lessonData.real_world_example.output && (
                            <div className="text-xs font-intern-mono text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                              Output: {lessonData.real_world_example.output}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Terminal Commands (Separate Section) */}
                      {lessonData.terminal_commands && lessonData.terminal_commands.length > 0 && (
                        <div className="space-y-3">
                          {lessonData.terminal_commands.map((cmdItem, cIdx) => (
                            <div
                              key={cIdx}
                              className="rounded-2xl overflow-hidden border border-stone-200 bg-white shadow-sm"
                            >
                              <div className="px-4 py-2.5 bg-[#12131A] text-zinc-100 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2 min-w-0">
                                  <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
                                  <span className="text-xs font-semibold text-white">{cmdItem.title}</span>
                                  {cmdItem.folder && (
                                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-[11px] font-intern-mono text-amber-300">
                                      Folder: {cmdItem.folder}
                                    </span>
                                  )}
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/50 text-[10px] font-semibold uppercase">
                                    TERMINAL
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await navigator.clipboard.writeText(cmdItem.command);
                                    setCopiedCmdIdx(cIdx);
                                    setTimeout(() => setCopiedCmdIdx(null), 1800);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white cursor-pointer"
                                >
                                  {copiedCmdIdx === cIdx ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" />
                                      <span>Copy Command</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="p-4 bg-[#181A24] text-xs font-intern-mono overflow-x-auto leading-relaxed text-emerald-300">
                                <code>{cmdItem.command}</code>
                              </pre>
                              {(cmdItem.explanation || cmdItem.expected_output) && (
                                <div className="p-4 bg-white border-t border-stone-200 space-y-2 text-xs">
                                  {cmdItem.expected_output && (
                                    <pre className="p-2.5 rounded-lg bg-[#12131A] text-emerald-300 font-intern-mono text-xs whitespace-pre-wrap">
                                      {cmdItem.expected_output}
                                    </pre>
                                  )}
                                  {cmdItem.explanation && (
                                    <p className="text-zinc-600 leading-relaxed">{cmdItem.explanation}</p>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Code Snippets */}
                      {step.code_snippets && step.code_snippets.length > 0 && (
                        <div className="space-y-4">
                          {step.code_snippets.map((snippet, idx) => {
                            const canRun =
                              snippet.runnable !== false &&
                              snippet.language.toLowerCase() === "python";
                            return (
                              <div
                                key={idx}
                                className="rounded-2xl overflow-hidden border border-stone-200 bg-white shadow-sm"
                              >
                                <div className="px-4 py-2.5 bg-[#12131A] text-zinc-100 flex flex-wrap items-center justify-between gap-3">
                                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                                    <FileCode2 className="w-4 h-4 text-violet-400 shrink-0" />
                                    <span className="text-xs font-semibold text-white truncate">
                                      {snippet.title}
                                    </span>
                                    {(snippet.folder_path || snippet.filename) && (
                                      <span className="px-2 py-0.5 rounded bg-zinc-800 text-[11px] font-intern-mono text-zinc-300">
                                        {snippet.folder_path ? `${snippet.folder_path}` : ""}
                                        {snippet.filename || ""}
                                      </span>
                                    )}
                                    <span className="px-1.5 py-0.5 rounded bg-violet-950 text-violet-300 border border-violet-700/50 text-[10px] font-semibold uppercase">
                                      {snippet.language}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleCopyCode(snippet.code, idx)}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white transition-colors cursor-pointer"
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
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-xs font-semibold text-white transition-colors cursor-pointer"
                                      >
                                        <Play className="w-3.5 h-3.5" />
                                        <span>Run Code</span>
                                      </button>
                                    )}
                                  </div>
                                </div>

                                <pre className="p-4 bg-[#181A24] text-xs sm:text-[13px] font-intern-mono overflow-x-auto leading-relaxed text-zinc-100">
                                  <code>{snippet.code}</code>
                                </pre>

                                {(snippet.expected_output || snippet.explanation) && (
                                  <div className="p-4 bg-white border-t border-stone-200 space-y-2.5">
                                    {snippet.expected_output && (
                                      <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                                          Expected Output
                                        </p>
                                        <pre className="p-2.5 rounded-lg bg-[#12131A] text-emerald-300 font-intern-mono text-xs whitespace-pre-wrap">
                                          {snippet.expected_output}
                                        </pre>
                                      </div>
                                    )}
                                    {snippet.explanation && (
                                      <p className="text-xs text-zinc-600 leading-relaxed">
                                        <strong className="text-zinc-900">Explanation:</strong>{" "}
                                        {snippet.explanation}
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Screenshots (if uploaded by Admin) */}
                      {lessonData.screenshots && lessonData.screenshots.length > 0 && (
                        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
                          <h3 className="font-intern-serif text-base font-bold text-zinc-900">
                            Interface Screenshots
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {lessonData.screenshots.map((shot, sIdx) => (
                              <div
                                key={sIdx}
                                className="rounded-xl border border-stone-200 overflow-hidden bg-[#FAF9F7]"
                              >
                                <button
                                  type="button"
                                  onClick={() => setZoomedShot(shot)}
                                  className="group relative block w-full bg-white cursor-pointer"
                                >
                                  <img
                                    src={shot.url}
                                    alt={shot.title}
                                    className="w-full h-44 object-contain"
                                  />
                                  <span className="absolute inset-0 bg-zinc-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5">
                                    <Eye className="w-4 h-4" /> Zoom
                                  </span>
                                </button>
                                <div className="p-3 border-t border-stone-200 space-y-1">
                                  <p className="text-xs font-bold text-zinc-900">{shot.title}</p>
                                  <p className="text-[11px] text-zinc-600">{shot.caption}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Step-by-Step Guide & IDE Instructions */}
                      <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
                        <h3 className="font-intern-serif text-base font-bold text-zinc-900">
                          Step-by-Step Guide
                        </h3>
                        {step.step_by_step_guide && step.step_by_step_guide.length > 0 && (
                          <ol className="space-y-2.5">
                            {step.step_by_step_guide.map((g, idx) => (
                              <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-zinc-700">
                                <span className="w-6 h-6 rounded-full bg-violet-100 text-[#6D28D9] text-xs font-bold flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                <span className="pt-0.5 leading-relaxed">{g}</span>
                              </li>
                            ))}
                          </ol>
                        )}
                        {step.ide_instructions && (
                          <div className="p-3.5 rounded-xl bg-[#FAF9F7] border border-stone-200 flex items-start gap-2.5 text-xs text-zinc-700">
                            <Laptop className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                            <span>{step.ide_instructions}</span>
                          </div>
                        )}
                      </div>

                      {/* Common Errors */}
                      {step.common_errors && step.common_errors.length > 0 && (
                        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-3">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                            <AlertTriangle className="w-4 h-4" />
                            <span>Common Mistakes & Fixes</span>
                          </div>
                          <div className="space-y-2.5">
                            {step.common_errors.map((errItem, idx) => (
                              <div
                                key={idx}
                                className="p-3.5 rounded-xl border border-stone-200 bg-[#FAF9F7] space-y-1 text-xs"
                              >
                                <p className="font-bold text-red-700 font-intern-mono">
                                  {errItem.error}
                                </p>
                                <p className="text-zinc-600">
                                  <strong className="text-zinc-900">Cause:</strong> {errItem.cause}
                                </p>
                                <p className="text-zinc-700">
                                  <strong className="text-emerald-700">Fix:</strong> {errItem.fix}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Quick Practice Tasks */}
                      {lessonData.practice_activities && lessonData.practice_activities.length > 0 && (
                        <div className="bg-white rounded-2xl border border-violet-200 p-6 space-y-4">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
                            <Code2 className="w-4 h-4" />
                            <span>Quick Practice Tasks</span>
                          </div>
                          <div className="space-y-3">
                            {lessonData.practice_activities.map((act) => (
                              <div
                                key={act.id}
                                className="p-4 rounded-xl border border-stone-200 bg-[#FAF9F7] space-y-2"
                              >
                                <h4 className="text-xs font-bold text-zinc-900">{act.title}</h4>
                                <p className="text-xs text-zinc-700">{act.prompt}</p>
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
                                    placeholder="Write your short explanation here..."
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 bg-white focus:outline-none focus:border-[#6D28D9]"
                                  />
                                ) : (
                                  <div className="flex flex-wrap items-center gap-2">
                                    {act.starter_code && (
                                      <button
                                        type="button"
                                        onClick={() => handleRunInLab(act.starter_code!)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
                                      >
                                        <Play className="w-3.5 h-3.5" />
                                        <span>Load in Practice Lab</span>
                                      </button>
                                    )}
                                    {act.solution_hint && (
                                      <span className="text-[11px] text-zinc-500">
                                        Hint: {act.solution_hint}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Shared Interactive Python Practice Lab (when runnable Python exists) */}
                      {(!step.code_snippets?.length ||
                        step.code_snippets.some(
                          (s) => s.runnable !== false && s.language.toLowerCase() === "python"
                        )) && (
                        <div ref={practiceLabRef}>
                          <PythonPracticeLab
                            title="CodexPetra Python & NumPy Practice Lab"
                            initialCode={defaultLabCode}
                            expectedOutput={step.expected_output}
                            externalCodeSync={labSync}
                            height={230}
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => handleSwitchTab("learn")}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-zinc-700 cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>Back to Learn</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSwitchTab("submit")}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer shadow-sm"
                        >
                          <span>Continue to Submit</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: SUBMIT SCREENSHOT EVIDENCE */}
                  {activeTab === "submit" && (
                    <div className="space-y-5">
                      <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-7 space-y-5">
                        <div>
                          <h2 className="font-intern-serif text-xl font-bold text-zinc-900">
                            Attach your proof
                          </h2>
                          <p className="text-xs text-zinc-600 mt-1">
                            Upload a screenshot from the Practice Lab, Google Colab, or VS Code showing your completed step output.
                          </p>
                        </div>

                        {step.latest_submission && (
                          <div
                            className={`p-4 rounded-xl border text-xs space-y-1.5 ${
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
                                <strong>Admin Feedback:</strong>{" "}
                                {step.latest_submission.admin_feedback}
                              </p>
                            )}
                            <p className="text-[11px] opacity-80">
                              Submitted{" "}
                              {new Date(step.latest_submission.submitted_at).toLocaleString()}
                            </p>
                          </div>
                        )}

                        {canSubmit ? (
                          <form onSubmit={handleSubmitStep} className="space-y-4">
                            {submitMsg && (
                              <div
                                className={`p-3 rounded-xl border text-xs ${
                                  submitMsg.type === "ok"
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                    : "bg-red-50 border-red-200 text-red-700"
                                }`}
                              >
                                {submitMsg.text}
                              </div>
                            )}

                            <div className="space-y-1.5">
                              <label className="block text-xs font-semibold text-zinc-700">
                                Screenshot Evidence (PNG / JPG / WebP)
                              </label>
                              <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-stone-300 hover:border-[#6D28D9] bg-[#FAF9F7] cursor-pointer text-center transition-colors">
                                <Upload className="w-5 h-5 text-[#6D28D9] mb-2" />
                                <span className="text-xs font-semibold text-zinc-800">
                                  {screenshotFile
                                    ? screenshotFile.name
                                    : "Click to select screenshot"}
                                </span>
                                <span className="text-[11px] text-zinc-500 mt-0.5">
                                  Max size 5 MB
                                </span>
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp"
                                  className="hidden"
                                  onChange={(e) =>
                                    setScreenshotFile(e.target.files?.[0] || null)
                                  }
                                />
                              </label>
                              {previewUrl && (
                                <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-100 mt-2">
                                  <img
                                    src={previewUrl}
                                    alt="Preview"
                                    className="w-full max-h-60 object-contain"
                                  />
                                </div>
                              )}
                            </div>

                            <div className="space-y-1.5">
                              <label
                                htmlFor="step-github-url"
                                className="block text-xs font-semibold text-zinc-700"
                              >
                                GitHub Repository Link (Optional)
                              </label>
                              <input
                                id="step-github-url"
                                type="url"
                                value={githubUrl}
                                onChange={(e) => setGithubUrl(e.target.value)}
                                placeholder="https://github.com/your-username/student-management-system"
                                className="w-full px-3.5 py-2 text-xs rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-[#6D28D9]"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label
                                htmlFor="step-submission-desc"
                                className="block text-xs font-semibold text-zinc-700"
                              >
                                What did you implement & verify?
                              </label>
                              <textarea
                                id="step-submission-desc"
                                rows={3}
                                required
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Briefly describe what you tested and verified..."
                                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-[#6D28D9]"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={submitting}
                              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer shadow-sm"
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
                          <div className="p-4 rounded-xl bg-[#FAF9F7] border border-stone-200 text-xs text-zinc-600">
                            {step.status === "approved"
                              ? "This step has been approved. Move on to the next step!"
                              : "Your submission is queued for administrator review."}
                          </div>
                        )}

                        {step.submission_history && step.submission_history.length > 0 && (
                          <div className="pt-4 border-t border-stone-200 space-y-3">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                              Submission History ({step.submission_history.length})
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {step.submission_history.map((sub) => (
                                <div
                                  key={sub.id}
                                  className="p-3 rounded-xl border border-stone-200 bg-[#FAF9F7] space-y-2 text-xs"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold capitalize text-zinc-800">
                                      {sub.status}
                                    </span>
                                    <span className="text-[11px] text-zinc-500">
                                      {new Date(sub.submitted_at).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <a
                                    href={sub.screenshot_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block rounded-lg overflow-hidden border border-stone-200 bg-white"
                                  >
                                    <img
                                      src={sub.screenshot_url}
                                      alt="Submitted proof"
                                      className="w-full h-32 object-cover"
                                    />
                                  </a>
                                  <p className="text-zinc-700">{sub.description}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => handleSwitchTab("example")}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-zinc-700 cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>Back to Example</span>
                        </button>

                        {isLastStepInActiveChapter && hasCurrentChapterAssessment ? (
                          <button
                            type="button"
                            onClick={() => handleOpenAssessment(activeChapter.id)}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer shadow-sm"
                          >
                            <Trophy className="w-3.5 h-3.5" />
                            <span>Open Module Quiz & Lab</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!nextEntry || !nextEntry.step.is_unlocked}
                            onClick={() => nextEntry && handleSelectStep(nextEntry.step.id)}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
                          >
                            {nextEntry && !nextEntry.step.is_unlocked && (
                              <Lock className="w-3.5 h-3.5" />
                            )}
                            <span>Next Step</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right Contextual Sidebar ("This step" + "UP NEXT") */}
            <aside className="w-full xl:w-[270px] shrink-0 space-y-4">
              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3.5">
                <h3 className="font-intern-serif text-base font-bold text-zinc-900">
                  This step
                </h3>
                <div className="space-y-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handleSwitchTab("learn")}
                    className="w-full flex items-center gap-2.5 text-left text-zinc-700 hover:text-zinc-900 cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center ${
                        hasReadConcept
                          ? "bg-[#6D28D9] text-white"
                          : "border border-stone-300"
                      }`}
                    />
                    <span className={activeTab === "learn" ? "font-semibold text-zinc-900" : ""}>
                      Read the concept
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwitchTab("example")}
                    className="w-full flex items-center gap-2.5 text-left text-zinc-700 hover:text-zinc-900 cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center ${
                        hasSeenExample
                          ? "bg-[#6D28D9] text-white"
                          : activeTab === "example"
                          ? "bg-[#2563EB] text-white"
                          : "border border-stone-300"
                      }`}
                    />
                    <span className={activeTab === "example" ? "font-semibold text-zinc-900" : ""}>
                      See the example
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwitchTab("submit")}
                    className="w-full flex items-center gap-2.5 text-left text-zinc-700 hover:text-zinc-900 cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center ${
                        hasAttachedProof
                          ? "bg-emerald-600 text-white"
                          : "border border-stone-300"
                      }`}
                    >
                      {hasAttachedProof && <Check className="w-2.5 h-2.5" />}
                    </span>
                    <span className={activeTab === "submit" ? "font-semibold text-zinc-900" : ""}>
                      Attach your proof
                    </span>
                  </button>
                </div>
              </div>

              {nextEntry && (
                <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#EA580C]">
                    UP NEXT
                  </div>
                  <button
                    type="button"
                    disabled={!nextEntry.step.is_unlocked}
                    onClick={() => handleSelectStep(nextEntry.step.id)}
                    className={`text-left text-sm font-bold leading-snug ${
                      nextEntry.step.is_unlocked
                        ? "text-zinc-900 hover:text-[#6D28D9] cursor-pointer"
                        : "text-zinc-400 cursor-not-allowed"
                    }`}
                  >
                    Step {nextEntry.step.order_index}: {nextEntry.step.title}
                  </button>
                  {!nextEntry.step.is_unlocked && (
                    <p className="text-[11px] text-zinc-500 flex items-center gap-1 pt-0.5">
                      <Lock className="w-3 h-3" /> Unlocks after admin approval
                    </p>
                  )}
                </div>
              )}
            </aside>
          </div>
        )}
      </main>

      {/* Screenshot Zoom Modal */}
      {zoomedShot && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/80 flex items-center justify-center p-4"
          onClick={() => setZoomedShot(null)}
        >
          <div
            className="bg-white rounded-2xl border border-stone-200 max-w-4xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-900">{zoomedShot.title}</span>
              <button
                type="button"
                onClick={() => setZoomedShot(null)}
                className="p-1 rounded hover:bg-stone-100 text-zinc-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#12131A] flex justify-center">
              <img
                src={zoomedShot.url}
                alt={zoomedShot.title}
                className="max-h-[75vh] object-contain"
              />
            </div>
            <div className="px-4 py-3 bg-white border-t border-stone-200 text-xs text-zinc-600">
              {zoomedShot.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
