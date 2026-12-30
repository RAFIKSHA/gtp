"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type {
  InternCodeSnippet,
  InternInterviewQA,
  InternLearningResource,
  InternLessonData,
  InternScreenshotItem,
} from "@/types/internship";

interface StepAdmin {
  id: string;
  chapter: string;
  title: string;
  order_index: number;
  points_reward: number;
  is_published: boolean;
  learning_objective: string;
  practical_instructions: string;
  step_by_step_guide: string[];
  code_snippets: InternCodeSnippet[];
  ide_instructions: string;
  expected_output: string;
  common_errors: Array<{ error: string; cause: string; fix: string }>;
  lesson_data?: InternLessonData;
}

interface ChapterAdmin {
  id: string;
  module: string;
  title: string;
  summary: string;
  order_index: number;
  is_published: boolean;
  unlock_steps: boolean;
  steps: StepAdmin[];
}

interface ModuleAdmin {
  id: string;
  title: string;
  description: string;
  track: string;
  order_index: number;
  estimated_hours: number;
  is_published: boolean;
  chapters: ChapterAdmin[];
}

export function AdminCurriculumTab({ onChanged }: { onChanged: () => void }) {
  const [modules, setModules] = useState<ModuleAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  // Filters & UI state
  const [search, setSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
  const [showCreateForms, setShowCreateForms] = useState(false);

  // Edit Subject modal state
  const [editingSubject, setEditingSubject] = useState<ModuleAdmin | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editTrack, setEditTrack] = useState("");
  const [editHours, setEditHours] = useState("10");
  const [editOrder, setEditOrder] = useState("1");

  // Edit Step & Screenshots modal state
  const [editingStep, setEditingStep] = useState<StepAdmin | null>(null);
  const [stepEditTitle, setStepEditTitle] = useState("");
  const [stepEditObjective, setStepEditObjective] = useState("");
  const [stepEditInstructions, setStepEditInstructions] = useState("");
  const [stepEditIde, setStepEditIde] = useState("");
  const [stepEditExpected, setStepEditExpected] = useState("");
  const [stepEditPoints, setStepEditPoints] = useState("10");
  const [stepShots, setStepShots] = useState<InternScreenshotItem[]>([]);
  const [stepSnippets, setStepSnippets] = useState<InternCodeSnippet[]>([]);
  const [stepInterviewQAs, setStepInterviewQAs] = useState<InternInterviewQA[]>([]);
  const [stepResources, setStepResources] = useState<InternLearningResource[]>([]);
  const [newQaQuestion, setNewQaQuestion] = useState("");
  const [newQaAnswer, setNewQaAnswer] = useState("");
  const [newResTitle, setNewResTitle] = useState("");
  const [newResUrl, setNewResUrl] = useState("");
  const [shotTitle, setShotTitle] = useState("");
  const [shotCaption, setShotCaption] = useState("");
  const [shotAnnotation, setShotAnnotation] = useState("");
  const [shotUploading, setShotUploading] = useState(false);

  // Create Module/Subject form
  const [modTitle, setModTitle] = useState("");
  const [modDesc, setModDesc] = useState("");
  const [modTrack, setModTrack] = useState("Data Science Internship");
  const [modHours, setModHours] = useState("12");

  // Create Chapter form
  const [chModuleId, setChModuleId] = useState("");
  const [chTitle, setChTitle] = useState("");
  const [chSummary, setChSummary] = useState("");

  // Create Step form
  const [stChapterId, setStChapterId] = useState("");
  const [stTitle, setStTitle] = useState("");
  const [stPoints, setStPoints] = useState("10");
  const [stObjective, setStObjective] = useState("");
  const [stInstructions, setStInstructions] = useState("");
  const [stGuideLines, setStGuideLines] = useState("");
  const [stCodeTitle, setStCodeTitle] = useState("Starter Implementation");
  const [stCodeLang, setStCodeLang] = useState("python");
  const [stCodeFile, setStCodeFile] = useState("lab.py");
  const [stCodeBody, setStCodeBody] = useState("");
  const [stIdeInstr, setStIdeInstr] = useState(
    "Open the project in VS Code, Google Colab, or Antigravity and verify output."
  );
  const [stExpectedOut, setStExpectedOut] = useState("");
  const [stErrorText, setStErrorText] = useState("");
  const [stErrorFix, setStErrorFix] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await internApiFetch<{ modules: ModuleAdmin[] }>("/admin/modules");
      setModules(res.modules);
      if (res.modules[0]) {
        setChModuleId((p) => p || res.modules[0].id);
        const firstCh = res.modules.flatMap((m) => m.chapters)[0];
        if (firstCh) setStChapterId((p) => p || firstCh.id);
      }
      setErrMsg(null);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Failed to load subjects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const tracks = useMemo(() => {
    const set = new Set(modules.map((m) => m.track).filter(Boolean));
    return ["ALL", ...Array.from(set)];
  }, [modules]);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return modules.filter((m) => {
      if (trackFilter !== "ALL" && m.track !== trackFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.track.toLowerCase().includes(q) ||
        m.chapters.some((c) => c.title.toLowerCase().includes(q))
      );
    });
  }, [modules, search, trackFilter]);

  const toggleSubjectVisibility = async (mod: ModuleAdmin) => {
    setBusy(true);
    setMsg(null);
    try {
      await internApiFetch(`/admin/modules/${mod.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_published: !mod.is_published }),
      });
      setMsg(
        `'${mod.title}' is now ${!mod.is_published ? "Visible to students" : "Hidden from students"}.`
      );
      await load();
      onChanged();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Failed to toggle visibility.");
    } finally {
      setBusy(false);
    }
  };

  const handleBulkVisibility = async (publish: boolean) => {
    const ids = filteredModules.map((m) => m.id);
    if (ids.length === 0) return;
    setBusy(true);
    setMsg(null);
    try {
      await internApiFetch("/admin/modules/bulk-visibility", {
        method: "POST",
        body: JSON.stringify({ module_ids: ids, is_published: publish }),
      });
      setMsg(
        `${ids.length} subject(s) marked as ${publish ? "Visible" : "Hidden"}.`
      );
      await load();
      onChanged();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Bulk update failed.");
    } finally {
      setBusy(false);
    }
  };

  const moveSubject = async (modId: string, direction: -1 | 1) => {
    const idx = modules.findIndex((m) => m.id === modId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= modules.length) return;

    const reordered = [...modules];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);

    setBusy(true);
    setMsg(null);
    try {
      await internApiFetch("/admin/modules/reorder", {
        method: "POST",
        body: JSON.stringify({ ordered_ids: reordered.map((m) => m.id) }),
      });
      setMsg(`Updated sequence for '${moved.title}'.`);
      await load();
      onChanged();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Failed to reorder subjects.");
    } finally {
      setBusy(false);
    }
  };

  const moveChapter = async (mod: ModuleAdmin, chId: string, direction: -1 | 1) => {
    const idx = mod.chapters.findIndex((c) => c.id === chId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= mod.chapters.length) return;

    const reordered = [...mod.chapters];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);

    setBusy(true);
    try {
      await internApiFetch("/admin/chapters/reorder", {
        method: "POST",
        body: JSON.stringify({ ordered_ids: reordered.map((c) => c.id) }),
      });
      await load();
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const toggleChapterVisibility = async (ch: ChapterAdmin) => {
    setBusy(true);
    try {
      await internApiFetch(`/admin/chapters/${ch.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_published: !ch.is_published }),
      });
      await load();
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const moveStep = async (ch: ChapterAdmin, stepId: string, direction: -1 | 1) => {
    const idx = ch.steps.findIndex((s) => s.id === stepId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= ch.steps.length) return;

    const reordered = [...ch.steps];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);

    setBusy(true);
    try {
      await internApiFetch("/admin/steps/reorder", {
        method: "POST",
        body: JSON.stringify({ ordered_ids: reordered.map((s) => s.id) }),
      });
      await load();
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const toggleStepVisibility = async (st: StepAdmin) => {
    setBusy(true);
    try {
      await internApiFetch(`/admin/steps/${st.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_published: !st.is_published }),
      });
      await load();
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const openEditModal = (mod: ModuleAdmin) => {
    setEditingSubject(mod);
    setEditTitle(mod.title);
    setEditDesc(mod.description);
    setEditTrack(mod.track);
    setEditHours(String(mod.estimated_hours));
    setEditOrder(String(mod.order_index));
  };

  const handleSaveSubjectEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject) return;
    setBusy(true);
    try {
      await internApiFetch(`/admin/modules/${editingSubject.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDesc.trim(),
          track: editTrack.trim(),
          estimated_hours: Number(editHours) || 4,
          order_index: Number(editOrder) || 1,
        }),
      });
      setEditingSubject(null);
      setMsg("Subject updated.");
      await load();
      onChanged();
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Failed to update subject.");
    } finally {
      setBusy(false);
    }
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    await internApiFetch("/admin/modules", {
      method: "POST",
      body: JSON.stringify({
        title: modTitle.trim(),
        description: modDesc.trim(),
        track: modTrack.trim(),
        estimated_hours: Number(modHours) || 4,
      }),
    });
    setModTitle("");
    setModDesc("");
    setMsg("Subject / Module created.");
    await load();
    onChanged();
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chModuleId) return;
    setMsg(null);
    await internApiFetch("/admin/chapters", {
      method: "POST",
      body: JSON.stringify({
        module: chModuleId,
        title: chTitle.trim(),
        summary: chSummary.trim(),
      }),
    });
    setChTitle("");
    setChSummary("");
    setMsg("Chapter / Module added.");
    await load();
    onChanged();
  };

  const handleCreateStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stChapterId) return;
    setMsg(null);
    const guide = stGuideLines
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const snippets = stCodeBody.trim()
      ? [
          {
            title: stCodeTitle.trim() || "Code Snippet",
            language: stCodeLang.trim() || "python",
            filename: stCodeFile.trim() || undefined,
            code: stCodeBody,
          },
        ]
      : [];
    const errors = stErrorText.trim()
      ? [
          {
            error: stErrorText.trim(),
            cause: "Environment or configuration mismatch",
            fix: stErrorFix.trim() || "Verify local environment and syntax.",
          },
        ]
      : [];

    await internApiFetch("/admin/steps", {
      method: "POST",
      body: JSON.stringify({
        chapter: stChapterId,
        title: stTitle.trim(),
        points_reward: Number(stPoints) || 10,
        learning_objective: stObjective.trim(),
        practical_instructions: stInstructions.trim(),
        step_by_step_guide: guide,
        code_snippets: snippets,
        ide_instructions: stIdeInstr.trim(),
        expected_output: stExpectedOut.trim(),
        common_errors: errors,
      }),
    });
    setStTitle("");
    setStObjective("");
    setStInstructions("");
    setStGuideLines("");
    setStCodeBody("");
    setStExpectedOut("");
    setStErrorText("");
    setStErrorFix("");
    setMsg("Practical step added.");
    await load();
    onChanged();
  };

  const allChapters = modules.flatMap((m) =>
    m.chapters.map((c) => ({ id: c.id, label: `${m.title} → ${c.title}` }))
  );

  const visibleCount = modules.filter((m) => m.is_published).length;

  return (
    <div className="space-y-6">
      {msg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          {msg}
        </div>
      )}
      {errMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {errMsg}
        </div>
      )}

      {/* Visibility & Sequence Control Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#6D28D9]" />
              <span>Subjects Visibility & Sequence Control</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Control exactly which subjects are visible to interns ({visibleCount} of {modules.length} currently visible) and reorder their display sequence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleBulkVisibility(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Eye className="w-3.5 h-3.5" /> Show Filtered
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleBulkVisibility(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <EyeOff className="w-3.5 h-3.5" /> Hide Filtered
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForms((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showCreateForms ? "Hide Add Forms" : "Add Subject / Chapter / Step"}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subjects or modules..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#6D28D9]"
            />
          </div>
          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
          >
            {tracks.map((tr) => (
              <option key={tr} value={tr}>
                {tr === "ALL" ? "All Tracks" : tr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Collapsible Creation Forms */}
      {showCreateForms && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleCreateModule}
              className="bg-white rounded-xl border border-slate-200 p-5 space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#6D28D9]" /> Create Subject / Module
              </h3>
              <input
                type="text"
                required
                placeholder="Subject Title"
                value={modTitle}
                onChange={(e) => setModTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <textarea
                rows={2}
                placeholder="Subject Description"
                value={modDesc}
                onChange={(e) => setModDesc(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Track"
                  value={modTrack}
                  onChange={(e) => setModTrack(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Estimated Hours"
                  value={modHours}
                  onChange={(e) => setModHours(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                Add Subject
              </button>
            </form>

            <form
              onSubmit={handleCreateChapter}
              className="bg-white rounded-xl border border-slate-200 p-5 space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#6D28D9]" /> Add Module / Chapter to Subject
              </h3>
              <select
                value={chModuleId}
                onChange={(e) => setChModuleId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Module / Chapter Title"
                value={chTitle}
                onChange={(e) => setChTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <textarea
                rows={2}
                placeholder="Summary"
                value={chSummary}
                onChange={(e) => setChSummary(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                Add Chapter
              </button>
            </form>
          </div>

          <form
            onSubmit={handleCreateStep}
            className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#6D28D9]" /> Add Practical Topic / Step
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select
                value={stChapterId}
                onChange={(e) => setStChapterId(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                {allChapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Topic / Step Title"
                value={stTitle}
                onChange={(e) => setStTitle(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <input
                type="number"
                min={0}
                placeholder="Points Reward"
                value={stPoints}
                onChange={(e) => setStPoints(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <textarea
                rows={3}
                required
                placeholder="Learning Objective..."
                value={stObjective}
                onChange={(e) => setStObjective(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <textarea
                rows={3}
                required
                placeholder="Practical Instructions..."
                value={stInstructions}
                onChange={(e) => setStInstructions(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <textarea
                rows={3}
                placeholder="Step-by-Step Guide (one step per line)..."
                value={stGuideLines}
                onChange={(e) => setStGuideLines(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <textarea
                rows={3}
                placeholder="VS Code / Google Colab / Antigravity Instructions..."
                value={stIdeInstr}
                onChange={(e) => setStIdeInstr(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
              <p className="text-xs font-bold text-slate-700">Code Snippet (Optional)</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Snippet Title"
                  value={stCodeTitle}
                  onChange={(e) => setStCodeTitle(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                />
                <input
                  type="text"
                  placeholder="Language (python, sql, bash)"
                  value={stCodeLang}
                  onChange={(e) => setStCodeLang(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                />
                <input
                  type="text"
                  placeholder="Filename"
                  value={stCodeFile}
                  onChange={(e) => setStCodeFile(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                />
              </div>
              <textarea
                rows={4}
                placeholder="Paste code snippet here..."
                value={stCodeBody}
                onChange={(e) => setStCodeBody(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded border border-slate-300 bg-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Expected Output"
                value={stExpectedOut}
                onChange={(e) => setStExpectedOut(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <input
                type="text"
                placeholder="Common Error (Optional)"
                value={stErrorText}
                onChange={(e) => setStErrorText(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <input
                type="text"
                placeholder="Error Fix (Optional)"
                value={stErrorFix}
                onChange={(e) => setStErrorFix(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
            >
              Save Practical Step
            </button>
          </form>
        </div>
      )}

      {/* Subjects Sequence & Visibility Table/List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between text-xs font-bold text-slate-700">
          <span>
            Subjects & Curriculum Order ({filteredModules.length} shown)
          </span>
          <span className="text-slate-500 font-normal">
            Use ↑ / ↓ to reorder sequence · Click Visible/Hidden to control student access
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-xs text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#6D28D9]" /> Loading curriculum...
          </div>
        ) : filteredModules.length === 0 ? (
          <div className="p-6 text-xs text-slate-500">No subjects match your filter.</div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredModules.map((m) => {
              const globalIdx = modules.findIndex((item) => item.id === m.id);
              const totalSteps = m.chapters.reduce((acc, c) => acc + c.steps.length, 0);
              const isExpanded = expandedSubjects[m.id] ?? false;

              return (
                <div key={m.id} className={m.is_published ? "bg-white" : "bg-slate-50/70"}>
                  <div className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="px-2 py-1 rounded bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 shrink-0">
                        #{m.order_index}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4
                            className={`text-sm font-bold ${
                              m.is_published ? "text-slate-900" : "text-slate-500 line-through"
                            }`}
                          >
                            {m.title}
                          </h4>
                          <span className="px-2 py-0.5 rounded bg-violet-50 border border-violet-200 text-[10px] font-semibold text-[#6D28D9]">
                            {m.track}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {m.chapters.length} modules · {totalSteps} topics/steps · {m.estimated_hours}h
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {/* Visibility Toggle */}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => toggleSubjectVisibility(m)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                          m.is_published
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200"
                        }`}
                      >
                        {m.is_published ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Visible</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>

                      {/* Sequence Controls */}
                      <button
                        type="button"
                        disabled={busy || globalIdx <= 0}
                        onClick={() => moveSubject(m.id, -1)}
                        title="Move Subject Up"
                        className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-35 text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy || globalIdx >= modules.length - 1}
                        onClick={() => moveSubject(m.id, 1)}
                        title="Move Subject Down"
                        className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-35 text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(m)}
                        title="Edit Subject & Sequence"
                        className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSubjects((p) => ({ ...p, [m.id]: !isExpanded }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        <span>Modules ({m.chapters.length})</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Delete subject '${m.title}' and all its modules/steps?`))
                            return;
                          await internApiFetch(`/admin/modules/${m.id}`, { method: "DELETE" });
                          await load();
                          onChanged();
                        }}
                        title="Delete Subject"
                        className="p-1.5 rounded border border-red-200 bg-white text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Chapters & Steps */}
                  {isExpanded && (
                    <div className="px-5 pb-5 pt-2 bg-slate-50/60 border-t border-slate-200 space-y-3">
                      {m.chapters.map((ch, cIdx) => (
                        <div
                          key={ch.id}
                          className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-xs font-bold text-slate-800">
                              #{ch.order_index} · {ch.title}{" "}
                              <span className="font-normal text-slate-500">
                                ({ch.steps.length} steps)
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => toggleChapterVisibility(ch)}
                                className={`px-2 py-0.5 rounded text-[11px] font-semibold border cursor-pointer ${
                                  ch.is_published
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-slate-100 text-slate-500 border-slate-300"
                                }`}
                              >
                                {ch.is_published ? "Visible" : "Hidden"}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={async () => {
                                  setBusy(true);
                                  try {
                                    await internApiFetch(`/admin/chapters/${ch.id}`, {
                                      method: "PATCH",
                                      body: JSON.stringify({ unlock_steps: !ch.unlock_steps }),
                                    });
                                    await load();
                                    onChanged();
                                  } finally {
                                    setBusy(false);
                                  }
                                }}
                                className={`px-2 py-0.5 rounded text-[11px] font-semibold border cursor-pointer ${
                                  ch.unlock_steps
                                    ? "bg-purple-50 text-[#6D28D9] border-purple-200"
                                    : "bg-slate-50 text-slate-600 border-slate-300"
                                }`}
                                title="Toggle whether all steps in this module are unlocked immediately or require sequential approval"
                              >
                                {ch.unlock_steps ? "All Steps Unlocked" : "Sequential Lock"}
                              </button>
                              <button
                                type="button"
                                disabled={busy || cIdx === 0}
                                onClick={() => moveChapter(m, ch.id, -1)}
                                className="p-1 rounded border border-slate-200 disabled:opacity-35 cursor-pointer"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={busy || cIdx === m.chapters.length - 1}
                                onClick={() => moveChapter(m, ch.id, 1)}
                                className="p-1 rounded border border-slate-200 disabled:opacity-35 cursor-pointer"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!confirm(`Delete chapter '${ch.title}'?`)) return;
                                  await internApiFetch(`/admin/chapters/${ch.id}`, {
                                    method: "DELETE",
                                  });
                                  await load();
                                  onChanged();
                                }}
                                className="text-red-600 hover:underline text-[11px] ml-1 cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          <div className="space-y-1 pl-2">
                            {ch.steps.map((st, sIdx) => (
                              <div
                                key={st.id}
                                className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded bg-slate-50 border border-slate-200 text-xs"
                              >
                                <span className={!st.is_published ? "text-slate-400 line-through" : ""}>
                                  Step {st.order_index}: <strong>{st.title}</strong> (+{st.points_reward} pts)
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => toggleStepVisibility(st)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-semibold border cursor-pointer ${
                                      st.is_published
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                        : "bg-slate-100 text-slate-500 border-slate-300"
                                    }`}
                                  >
                                    {st.is_published ? "Visible" : "Hidden"}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy || sIdx === 0}
                                    onClick={() => moveStep(ch, st.id, -1)}
                                    className="p-1 rounded border border-slate-200 bg-white disabled:opacity-35 cursor-pointer"
                                  >
                                    <ArrowUp className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy || sIdx === ch.steps.length - 1}
                                    onClick={() => moveStep(ch, st.id, 1)}
                                    className="p-1 rounded border border-slate-200 bg-white disabled:opacity-35 cursor-pointer"
                                  >
                                    <ArrowDown className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingStep(st);
                                      setStepEditTitle(st.title);
                                      setStepEditObjective(st.learning_objective);
                                      setStepEditInstructions(st.practical_instructions);
                                      setStepEditIde(st.ide_instructions || "");
                                      setStepEditExpected(st.expected_output || "");
                                      setStepEditPoints(String(st.points_reward));
                                      setStepShots((st.lesson_data?.screenshots || []) as InternScreenshotItem[]);
                                      setStepSnippets((st.code_snippets || []) as InternCodeSnippet[]);
                                      setStepInterviewQAs((st.lesson_data?.interview_questions || []) as InternInterviewQA[]);
                                      setStepResources((st.lesson_data?.learning_resources || []) as InternLearningResource[]);
                                    }}
                                    title="Edit Step & Upload Screenshots"
                                    className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (!confirm(`Delete step '${st.title}'?`)) return;
                                      await internApiFetch(`/admin/steps/${st.id}`, {
                                        method: "DELETE",
                                      });
                                      await load();
                                      onChanged();
                                    }}
                                    className="text-red-600 hover:underline text-[11px] ml-1 cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Subject Modal */}
      {editingSubject && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSubjectEdit}
            className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Edit Subject & Sequence
              </h3>
              <button
                type="button"
                onClick={() => setEditingSubject(null)}
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Track</label>
                  <input
                    type="text"
                    value={editTrack}
                    onChange={(e) => setEditTrack(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Sequence #</label>
                  <input
                    type="number"
                    min={1}
                    value={editOrder}
                    onChange={(e) => setEditOrder(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Hours</label>
                  <input
                    type="number"
                    min={1}
                    value={editHours}
                    onChange={(e) => setEditHours(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingSubject(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Step & Screenshots Modal */}
      {editingStep && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await internApiFetch(`/admin/steps/${editingStep.id}`, {
                  method: "PATCH",
                  body: JSON.stringify({
                    title: stepEditTitle.trim(),
                    learning_objective: stepEditObjective.trim(),
                    practical_instructions: stepEditInstructions.trim(),
                    ide_instructions: stepEditIde.trim(),
                    expected_output: stepEditExpected.trim(),
                    points_reward: Number(stepEditPoints) || 10,
                    code_snippets: stepSnippets,
                    lesson_data: {
                      ...(editingStep.lesson_data || {}),
                      screenshots: stepShots,
                      interview_questions: stepInterviewQAs,
                      learning_resources: stepResources,
                    },
                  }),
                });
                setEditingStep(null);
                setMsg("Step content and screenshots updated.");
                await load();
                onChanged();
              } catch (err) {
                setErrMsg(err instanceof Error ? err.message : "Failed to update step.");
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Edit Step & Configure Screenshots
              </h3>
              <button
                type="button"
                onClick={() => setEditingStep(null)}
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Step Title</label>
                <input
                  type="text"
                  required
                  value={stepEditTitle}
                  onChange={(e) => setStepEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Points</label>
                <input
                  type="number"
                  min={0}
                  value={stepEditPoints}
                  onChange={(e) => setStepEditPoints(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Learning Objective</label>
              <textarea
                rows={2}
                required
                value={stepEditObjective}
                onChange={(e) => setStepEditObjective(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Practical Instructions</label>
              <textarea
                rows={2}
                required
                value={stepEditInstructions}
                onChange={(e) => setStepEditInstructions(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">IDE / Colab Instructions</label>
                <textarea
                  rows={2}
                  value={stepEditIde}
                  onChange={(e) => setStepEditIde(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Expected Output</label>
                <textarea
                  rows={2}
                  value={stepEditExpected}
                  onChange={(e) => setStepEditExpected(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>

            {/* Admin Code Examples, Interview Q&As & Learning Resources */}
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">
                  Code Examples ({stepSnippets.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setStepSnippets((prev) => [
                      ...prev,
                      {
                        title: `Example ${prev.length + 1}`,
                        language: "python",
                        filename: "app.py",
                        folder_path: "student-management-system/",
                        code: "# Add code example here\n",
                        runnable: false,
                      },
                    ])
                  }
                  className="px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  + Add Code Example
                </button>
              </div>
              {stepSnippets.map((snip, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={snip.title}
                      onChange={(e) =>
                        setStepSnippets((p) =>
                          p.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                        )
                      }
                      placeholder="Snippet title"
                      className="flex-1 px-2 py-1 rounded border border-slate-300"
                    />
                    <input
                      type="text"
                      value={snip.filename || ""}
                      onChange={(e) =>
                        setStepSnippets((p) =>
                          p.map((item, i) => (i === idx ? { ...item, filename: e.target.value } : item))
                        )
                      }
                      placeholder="Filename (app.py)"
                      className="w-32 px-2 py-1 rounded border border-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => setStepSnippets((p) => p.filter((_, i) => i !== idx))}
                      className="text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={snip.code}
                    onChange={(e) =>
                      setStepSnippets((p) =>
                        p.map((item, i) => (i === idx ? { ...item, code: e.target.value } : item))
                      )
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-slate-300 font-intern-mono text-[11px]"
                  />
                </div>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
              <div className="font-bold text-slate-800">
                Interview Questions ({stepInterviewQAs.length})
              </div>
              {stepInterviewQAs.map((qa, qIdx) => (
                <div key={qIdx} className="p-2.5 rounded bg-white border border-slate-200 flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-slate-900">{qa.question}</p>
                    <p className="text-slate-600">{qa.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStepInterviewQAs((p) => p.filter((_, i) => i !== qIdx))}
                    className="text-red-600 hover:underline shrink-0 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={newQaQuestion}
                  onChange={(e) => setNewQaQuestion(e.target.value)}
                  placeholder="Interview question..."
                  className="sm:col-span-5 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                />
                <input
                  type="text"
                  value={newQaAnswer}
                  onChange={(e) => setNewQaAnswer(e.target.value)}
                  placeholder="Simple answer..."
                  className="sm:col-span-5 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newQaQuestion.trim() || !newQaAnswer.trim()) return;
                    setStepInterviewQAs((p) => [
                      ...p,
                      { question: newQaQuestion.trim(), answer: newQaAnswer.trim() },
                    ]);
                    setNewQaQuestion("");
                    setNewQaAnswer("");
                  }}
                  className="sm:col-span-2 px-2.5 py-1.5 rounded bg-[#6D28D9] text-white font-semibold cursor-pointer"
                >
                  + Add Q&amp;A
                </button>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="font-bold text-slate-800">
                Learning Resources ({stepResources.length})
              </div>
              {stepResources.map((r, rIdx) => (
                <div key={rIdx} className="p-2 rounded bg-white border border-slate-200 flex items-center justify-between gap-2">
                  <span className="truncate">
                    <strong>{r.title}</strong> — {r.url}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStepResources((p) => p.filter((_, i) => i !== rIdx))}
                    className="text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={newResTitle}
                  onChange={(e) => setNewResTitle(e.target.value)}
                  placeholder="Resource title (e.g. Flask Official Docs)"
                  className="sm:col-span-5 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                />
                <input
                  type="url"
                  value={newResUrl}
                  onChange={(e) => setNewResUrl(e.target.value)}
                  placeholder="https://flask.palletsprojects.com/..."
                  className="sm:col-span-5 px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newResTitle.trim() || !newResUrl.trim()) return;
                    setStepResources((p) => [
                      ...p,
                      { title: newResTitle.trim(), url: newResUrl.trim() },
                    ]);
                    setNewResTitle("");
                    setNewResUrl("");
                  }}
                  className="sm:col-span-2 px-2.5 py-1.5 rounded bg-slate-800 text-white font-semibold cursor-pointer"
                >
                  + Add Link
                </button>
              </div>
            </div>

            {/* Admin Screenshot Uploader */}
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
              <div className="font-bold text-slate-800">
                Lesson Screenshots ({stepShots.length}) — Google Colab / Terminal Evidence
              </div>
              {stepShots.map((shot, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 p-2 rounded bg-white border border-slate-200"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={shot.url}
                      alt={shot.title}
                      className="w-12 h-12 rounded object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{shot.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">{shot.caption}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStepShots((p) => p.filter((_, i) => i !== idx))}
                    className="text-red-600 hover:underline shrink-0 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Screenshot Title (e.g. Google Colab Cell)"
                  value={shotTitle}
                  onChange={(e) => setShotTitle(e.target.value)}
                  className="px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                />
                <input
                  type="text"
                  placeholder="Caption below screenshot"
                  value={shotCaption}
                  onChange={(e) => setShotCaption(e.target.value)}
                  className="px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                />
                <input
                  type="text"
                  placeholder="Annotation (optional)"
                  value={shotAnnotation}
                  onChange={(e) => setShotAnnotation(e.target.value)}
                  className="px-2.5 py-1.5 rounded border border-slate-300 bg-white"
                />
              </div>

              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 font-semibold text-slate-700 cursor-pointer">
                {shotUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{shotUploading ? "Uploading..." : "Upload Screenshot Image"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setShotUploading(true);
                    try {
                      const fd = new FormData();
                      fd.append("file", file);
                      const uploaded = await internApiFetch<{ url: string }>("/admin/media/upload", {
                        method: "POST",
                        body: fd,
                      });
                      setStepShots((p) => [
                        ...p,
                        {
                          url: uploaded.url,
                          title: shotTitle.trim() || file.name,
                          caption: shotCaption.trim() || "Verified interface screenshot",
                          annotation: shotAnnotation.trim() || undefined,
                        },
                      ]);
                      setShotTitle("");
                      setShotCaption("");
                      setShotAnnotation("");
                    } catch (err) {
                      setErrMsg(err instanceof Error ? err.message : "Screenshot upload failed.");
                    } finally {
                      setShotUploading(false);
                    }
                  }}
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingStep(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-lg bg-[#6D28D9] text-white font-semibold cursor-pointer disabled:opacity-60"
              >
                Save Step Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
