"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  FileCode2,
  FolderKanban,
  Laptop,
  Loader2,
  Lock,
  Menu,
  Search,
  Send,
  Target,
  Terminal,
  Upload,
  X,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { FullscreenButton } from "@/components/ui/FullscreenButton";
import { internApiFetch } from "@/lib/intern/api";
import type {
  InternModuleCurriculum,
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
  return <span className="w-2.5 h-2.5 rounded-full bg-[#0F3D3E] shrink-0 mx-0.5" />;
}

function StepStatusPill({ status }: { status: InternStepItem["status"] }) {
  const styles: Record<InternStepItem["status"], string> = {
    approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    unlocked: "bg-teal-50 text-[#0F3D3E] border-teal-200",
    locked: "bg-slate-100 text-slate-500 border-slate-200",
  };
  const labels: Record<InternStepItem["status"], string> = {
    approved: "Approved · Step Complete",
    pending: "Pending Admin Review",
    rejected: "Rejected · Resubmission Required",
    unlocked: "Unlocked · Ready to Work",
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
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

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

        // Expand only the requested/first active module so sidebar stays tidy across 15+ subjects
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
          // Pick first unlocked & non-approved step, else very first step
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
      chapterTitle: string;
      step: InternStepItem;
    }> = [];
    for (const m of modules) {
      for (const c of m.chapters) {
        for (const s of c.steps) {
          list.push({ module: m, chapterTitle: c.title, step: s });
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

  const handleSelectStep = (stepId: string) => {
    setSelectedStepId(stepId);
    setSubmitMsg(null);
    setScreenshotFile(null);
    setDescription("");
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
      <div className="flex-1 flex items-center justify-center p-12 text-sm text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#0F3D3E] mr-2" />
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

  const { module: activeModule, chapterTitle, step } = currentEntry;
  const canSubmit =
    step.is_unlocked && step.status !== "approved" && step.status !== "pending";

  const sidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="p-3.5 border-b border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
            <FolderKanban className="w-4 h-4 text-[#0F3D3E]" />
            <span>Course Modules</span>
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
            placeholder="Search modules or steps..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F3D3E]/20 focus:border-[#0F3D3E]"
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
                className="w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100/80 flex items-start justify-between gap-2 text-left transition-colors cursor-pointer"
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
                  {mod.chapters.map((ch) => (
                    <div key={ch.id} className="py-2">
                      <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {ch.order_index}. {ch.title}
                      </div>
                      <div className="mt-1 space-y-0.5 px-1.5">
                        {ch.steps.map((st) => {
                          const isSelected = st.id === step.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => handleSelectStep(st.id)}
                              className={`w-full px-2.5 py-2 rounded-md text-left flex items-start gap-2 text-xs transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-[#0F3D3E]/10 text-[#0F3D3E] font-semibold border border-[#0F3D3E]/25"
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
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Sub-toolbar for mobile sidebar toggle & breadcrumb */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Menu className="w-4 h-4" />
            <span>Modules</span>
          </button>
          <div className="text-xs text-slate-500 truncate">
            <span className="font-semibold text-slate-700">{activeModule.title}</span>
            <span className="mx-1.5">/</span>
            <span>{chapterTitle}</span>
            <span className="mx-1.5">/</span>
            <span className="font-semibold text-[#0F3D3E]">Step {step.order_index}</span>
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
              className="h-full bg-[#0F3D3E]"
              style={{ width: `${activeModule.progress_percentage}%` }}
            />
          </div>
          <FullscreenButton showLabel />
        </div>
      </div>

      {/* Three-Pane Enterprise Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:block w-[290px] xl:w-[310px] shrink-0">
          <div className="sticky top-14 h-[calc(100vh-3.5rem)]">{sidebarBody}</div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/50"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative w-80 max-w-[85vw] h-full z-10">{sidebarBody}</div>
          </div>
        )}

        {/* Center Learning Content + Right Contextual Panel */}
        <div className="flex-1 min-w-0 bg-[#F8FAFC] flex flex-col xl:flex-row">
          {/* Center Column */}
          <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
            {/* Step Title Header */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <StepStatusPill status={step.status} />
                <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                  +{step.points_reward} Points on Approval
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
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
                {/* Learning Objective */}
                <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F3D3E]">
                    <Target className="w-4 h-4" />
                    <span>Learning Objective</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {step.learning_objective}
                  </p>
                </section>

                {/* Practical Instructions */}
                <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-2">
                  <h2 className="text-sm font-bold text-slate-900">Practical Instructions</h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {step.practical_instructions}
                  </p>
                </section>

                {/* Step-by-step Development Guide */}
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
                          <span className="w-6 h-6 rounded-md bg-[#0F3D3E] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed pt-0.5">{guideItem}</span>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}

                {/* Code Snippets */}
                {step.code_snippets && step.code_snippets.length > 0 && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Code2 className="w-4 h-4 text-[#0F3D3E]" />
                      <span>Code Snippets</span>
                    </div>

                    {step.code_snippets.map((snippet, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl overflow-hidden border border-slate-800 bg-[#0F172A] text-slate-100 shadow-sm"
                      >
                        <div className="px-4 py-2.5 bg-[#1E293B] border-b border-slate-700 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <FileCode2 className="w-4 h-4 text-teal-400 shrink-0" />
                            <span className="text-xs font-semibold text-white truncate">
                              {snippet.title}
                            </span>
                            {snippet.filename && (
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-mono text-slate-300">
                                {snippet.filename}
                              </span>
                            )}
                            <span className="px-1.5 py-0.5 rounded bg-teal-950 text-teal-300 text-[10px] font-semibold uppercase">
                              {snippet.language}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyCode(snippet.code, idx)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-xs font-medium text-white transition-colors shrink-0 cursor-pointer"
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
                        </div>

                        <pre className="p-4 text-xs sm:text-[13px] font-mono overflow-x-auto leading-relaxed text-slate-100">
                          <code>{snippet.code}</code>
                        </pre>
                      </div>
                    ))}
                  </section>
                )}

                {/* VS Code / Antigravity Instructions */}
                {step.ide_instructions && (
                  <section className="bg-teal-50/60 rounded-xl border border-teal-200 p-5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F3D3E]">
                      <Laptop className="w-4 h-4" />
                      <span>VS Code / Antigravity Instructions</span>
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                      {step.ide_instructions}
                    </p>
                  </section>
                )}

                {/* Expected Output */}
                {step.expected_output && (
                  <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                      <Terminal className="w-4 h-4 text-[#0F3D3E]" />
                      <span>Expected Output</span>
                    </div>
                    <div className="p-3.5 rounded-lg bg-slate-900 text-emerald-300 font-mono text-xs whitespace-pre-wrap leading-relaxed">
                      {step.expected_output}
                    </div>
                  </section>
                )}

                {/* Common Errors */}
                {step.common_errors && step.common_errors.length > 0 && (
                  <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Common Errors & Troubleshooting</span>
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
              </>
            )}

            {/* Bottom Step Navigation Bar */}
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

              <div className="flex items-center gap-2.5">
                {canSubmit && (
                  <a
                    href="#submission-panel"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F3D3E] hover:bg-[#134E4A] text-white text-xs font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit for Review</span>
                  </a>
                )}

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
              </div>
            </div>
          </div>

          {/* Right Contextual Panel: Screenshot Submission & Review Status */}
          <aside
            id="submission-panel"
            className="w-full xl:w-[360px] shrink-0 border-t xl:border-t-0 xl:border-l border-slate-200 bg-white p-5 space-y-5"
          >
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Verification & Screenshot Submission
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Submit screenshot evidence from VS Code, Antigravity, or your terminal/browser.
              </p>
            </div>

            {/* Latest Admin Feedback / Status */}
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

            {/* Upload Form */}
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
                  <label className="flex flex-col items-center justify-center p-4 rounded-lg border-2 border-dashed border-slate-300 hover:border-[#0F3D3E] bg-slate-50 cursor-pointer text-center transition-colors">
                    <Upload className="w-5 h-5 text-[#0F3D3E] mb-1.5" />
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
                    placeholder="Summarize what you built, commands run, and output verified..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0F3D3E]/20 focus:border-[#0F3D3E]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#0F3D3E] hover:bg-[#134E4A] disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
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
                  ? "Your submission is queued for administrator review. Check back shortly."
                  : "Complete and obtain approval on the previous step to unlock submission here."}
              </div>
            )}

            {/* Submission History */}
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
        </div>
      </div>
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
