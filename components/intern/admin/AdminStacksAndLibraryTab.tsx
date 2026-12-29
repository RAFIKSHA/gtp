"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Edit3,
  FolderTree,
  Layers,
  Link2,
  Loader2,
  Plus,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type { LearningModuleItem, TechnologyStackItem } from "@/types/internship";

interface PracticeModuleRef {
  id: string;
  title: string;
  track: string;
  chapters: Array<{ id: string; title: string }>;
}

interface AdminStacksAndLibraryTabProps {
  initialSection?: "stacks" | "library";
  onChanged: () => void;
}

export function AdminStacksAndLibraryTab({
  initialSection = "stacks",
  onChanged,
}: AdminStacksAndLibraryTabProps) {
  const [section, setSection] = useState<"stacks" | "library">(initialSection);
  const [stacks, setStacks] = useState<TechnologyStackItem[]>([]);
  const [modules, setModules] = useState<LearningModuleItem[]>([]);
  const [practiceIndex, setPracticeIndex] = useState<PracticeModuleRef[]>([]);
  const [selectedStackId, setSelectedStackId] = useState<string>("");
  const [filterDiff, setFilterDiff] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Stack form state
  const [showStackModal, setShowStackModal] = useState(false);
  const [editingStack, setEditingStack] = useState<TechnologyStackItem | null>(null);
  const [stackName, setStackName] = useState("");
  const [stackDesc, setStackDesc] = useState("");
  const [stackCategoriesText, setStackCategoriesText] = useState("");

  // Category quick add
  const [catNameMap, setCatNameMap] = useState<Record<string, string>>({});
  const [catParentMap, setCatParentMap] = useState<Record<string, string>>({});

  // Learning module modal state
  const [showModModal, setShowModModal] = useState(false);
  const [editingMod, setEditingMod] = useState<LearningModuleItem | null>(null);
  const [modStackId, setModStackId] = useState("");
  const [modCategoryId, setModCategoryId] = useState("");
  const [modTitle, setModTitle] = useState("");
  const [modDesc, setModDesc] = useState("");
  const [modDifficulty, setModDifficulty] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [modMinutes, setModMinutes] = useState("45");
  const [modVideoUrl, setModVideoUrl] = useState("");
  const [modObjectivesText, setModObjectivesText] = useState("");
  const [modExplanation, setModExplanation] = useState("");
  const [modNotes, setModNotes] = useState("");
  const [modCodeExample, setModCodeExample] = useState("");
  const [modResourceUrl, setModResourceUrl] = useState("");
  const [modPracticeQuestion, setModPracticeQuestion] = useState("");
  const [modCodingExercise, setModCodingExercise] = useState("");
  const [modPracticeModuleId, setModPracticeModuleId] = useState("");
  const [modPracticeChapterId, setModPracticeChapterId] = useState("");

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (selectedStackId) qs.set("stack_id", selectedStackId);
      if (filterDiff) qs.set("difficulty", filterDiff);
      const query = qs.toString() ? `?${qs.toString()}` : "";

      const [stRes, modRes, pracRes] = await Promise.all([
        internApiFetch<{ stacks: TechnologyStackItem[] }>("/admin/stacks"),
        internApiFetch<{ modules: LearningModuleItem[] }>(`/admin/learning-modules${query}`),
        internApiFetch<{ practice_modules: PracticeModuleRef[] }>("/admin/practice-modules-index"),
      ]);
      setStacks(stRes.stacks || []);
      setModules(modRes.modules || []);
      setPracticeIndex(pracRes.practice_modules || []);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load stacks and learning modules.");
    } finally {
      setLoading(false);
    }
  }, [selectedStackId, filterDiff]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreateStack = () => {
    setEditingStack(null);
    setStackName("");
    setStackDesc("");
    setStackCategoriesText("");
    setShowStackModal(true);
  };

  const openEditStack = (st: TechnologyStackItem) => {
    setEditingStack(st);
    setStackName(st.name);
    setStackDesc(st.description);
    setStackCategoriesText("");
    setShowStackModal(true);
  };

  const handleSaveStack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stackName.trim()) return;
    setBusyKey("save-stack");
    setErrorMsg(null);
    try {
      if (editingStack) {
        await internApiFetch(`/admin/stacks/${editingStack.id}`, {
          method: "PATCH",
          body: JSON.stringify({ name: stackName.trim(), description: stackDesc.trim() }),
        });
        setSuccessMsg("Technology stack updated.");
      } else {
        const categories = stackCategoriesText
          .split("\n")
          .map((c) => c.trim())
          .filter(Boolean);
        await internApiFetch("/admin/stacks", {
          method: "POST",
          body: JSON.stringify({
            name: stackName.trim(),
            description: stackDesc.trim(),
            categories,
          }),
        });
        setSuccessMsg("Technology stack created.");
      }
      setShowStackModal(false);
      await loadAll();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save technology stack.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleStackActive = async (st: TechnologyStackItem) => {
    try {
      await internApiFetch(`/admin/stacks/${st.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !st.is_active }),
      });
      await loadAll();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update stack status.");
    }
  };

  const handleDeleteStack = async (st: TechnologyStackItem) => {
    if (!window.confirm(`Delete stack "${st.name}" and its categories/learning modules?`)) return;
    try {
      await internApiFetch(`/admin/stacks/${st.id}`, { method: "DELETE" });
      await loadAll();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete stack.");
    }
  };

  const handleAddCategory = async (stackId: string) => {
    const name = (catNameMap[stackId] || "").trim();
    if (!name) return;
    setBusyKey(`add-cat-${stackId}`);
    try {
      await internApiFetch(`/admin/stacks/${stackId}/categories`, {
        method: "POST",
        body: JSON.stringify({
          name,
          parent: catParentMap[stackId] || null,
        }),
      });
      setCatNameMap((prev) => ({ ...prev, [stackId]: "" }));
      setCatParentMap((prev) => ({ ...prev, [stackId]: "" }));
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not add category.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    try {
      await internApiFetch(`/admin/categories/${catId}`, { method: "DELETE" });
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete category.");
    }
  };

  const openCreateMod = () => {
    setEditingMod(null);
    setModStackId(selectedStackId || stacks[0]?.id || "");
    setModCategoryId("");
    setModTitle("");
    setModDesc("");
    setModDifficulty("beginner");
    setModMinutes("45");
    setModVideoUrl("");
    setModObjectivesText("");
    setModExplanation("");
    setModNotes("");
    setModCodeExample("");
    setModResourceUrl("");
    setModPracticeQuestion("");
    setModCodingExercise("");
    setModPracticeModuleId("");
    setModPracticeChapterId("");
    setShowModModal(true);
  };

  const openEditMod = (m: LearningModuleItem) => {
    setEditingMod(m);
    setModStackId(m.stack);
    setModCategoryId(m.category || "");
    setModTitle(m.title);
    setModDesc(m.description);
    setModDifficulty(m.difficulty_level);
    setModMinutes(String(m.estimated_minutes));
    setModVideoUrl(m.video_url || "");
    setModObjectivesText((m.learning_objectives || []).join("\n"));
    setModExplanation(m.text_explanation || "");
    setModNotes(m.notes || "");
    setModCodeExample(m.code_examples?.[0]?.code || "");
    setModResourceUrl(m.downloadable_resources?.[0]?.url || "");
    setModPracticeQuestion(m.practice_questions?.[0]?.question || "");
    setModCodingExercise(m.coding_exercises?.[0]?.prompt || "");
    setModPracticeModuleId(m.linked_practice_module || "");
    setModPracticeChapterId(m.linked_practice_chapter || "");
    setShowModModal(true);
  };

  const handleSaveMod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modStackId || !modTitle.trim()) return;
    setBusyKey("save-mod");
    setErrorMsg(null);
    try {
      const payload = {
        stack: modStackId,
        category: modCategoryId || null,
        title: modTitle.trim(),
        description: modDesc.trim(),
        difficulty_level: modDifficulty,
        estimated_minutes: Math.max(5, Number(modMinutes) || 45),
        video_url: modVideoUrl.trim(),
        learning_objectives: modObjectivesText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        text_explanation: modExplanation.trim(),
        notes: modNotes.trim(),
        code_examples: modCodeExample.trim()
          ? [{ title: "Example Code", language: "python", code: modCodeExample }]
          : [],
        downloadable_resources: modResourceUrl.trim()
          ? [{ title: "Download Notes / Resource", url: modResourceUrl.trim(), type: "link" }]
          : [],
        practice_questions: modPracticeQuestion.trim()
          ? [{ question: modPracticeQuestion.trim() }]
          : [],
        coding_exercises: modCodingExercise.trim()
          ? [{ title: "Exercise", prompt: modCodingExercise.trim() }]
          : [],
        linked_practice_module: modPracticeModuleId || null,
        linked_practice_chapter: modPracticeChapterId || null,
      };

      if (editingMod) {
        await internApiFetch(`/admin/learning-modules/${editingMod.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setSuccessMsg("Learning module updated.");
      } else {
        await internApiFetch("/admin/learning-modules", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccessMsg("Learning module created.");
      }
      setShowModModal(false);
      await loadAll();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save learning module.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteMod = async (modId: string) => {
    if (!window.confirm("Delete this learning module?")) return;
    try {
      await internApiFetch(`/admin/learning-modules/${modId}`, { method: "DELETE" });
      await loadAll();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete module.");
    }
  };

  const activeFormStack = stacks.find((s) => s.id === modStackId);
  const selectedPracticeMod = practiceIndex.find((p) => p.id === modPracticeModuleId);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Subheader */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSection("stacks")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              section === "stacks" ? "bg-[#12131A] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Technology Stacks ({stacks.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSection("library")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              section === "library" ? "bg-[#12131A] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Learning Module Library ({modules.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCreateStack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Stack</span>
          </button>
          <button
            type="button"
            onClick={openCreateMod}
            disabled={stacks.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Learning Module</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex justify-between">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="font-bold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex justify-between">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg(null)} className="font-bold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* TECHNOLOGY STACKS */}
      {section === "stacks" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {stacks.length === 0 ? (
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              No technology stacks created yet. Click &ldquo;New Stack&rdquo; to create Python Development, Java, Web, or Data Science stacks.
            </div>
          ) : (
            stacks.map((st) => (
              <div key={st.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{st.name}</h3>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          st.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {st.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    {st.description && <p className="text-xs text-slate-600 mt-1">{st.description}</p>}
                    <div className="flex flex-wrap gap-2 mt-2 text-[11px] text-slate-500">
                      <span>{st.modules_count} modules</span>
                      <span>•</span>
                      <span>{st.projects_count} projects</span>
                      <span>•</span>
                      <span>{st.problems_count} coding problems</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditStack(st)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-600" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStackActive(st)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {st.is_active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteStack(st)}
                      className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                    </button>
                  </div>
                </div>

                {/* Categories / Subcategories */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <FolderTree className="w-3.5 h-3.5" />
                    <span>Categories & Topics ({st.categories?.length || 0})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(st.categories || []).map((cat) => (
                      <span
                        key={cat.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700"
                      >
                        <span>
                          {cat.parent_name ? `${cat.parent_name} › ` : ""}
                          {cat.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <input
                      type="text"
                      value={catNameMap[st.id] || ""}
                      onChange={(e) => setCatNameMap((prev) => ({ ...prev, [st.id]: e.target.value }))}
                      placeholder="Add topic / category (e.g., Flask Development)"
                      className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                    <select
                      value={catParentMap[st.id] || ""}
                      onChange={(e) => setCatParentMap((prev) => ({ ...prev, [st.id]: e.target.value }))}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                    >
                      <option value="">Top-level Category</option>
                      {(st.categories || [])
                        .filter((c) => !c.parent)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            Subcategory of {c.name}
                          </option>
                        ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleAddCategory(st.id)}
                      disabled={busyKey === `add-cat-${st.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* LEARNING MODULE LIBRARY */}
      {section === "library" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
            <select
              value={selectedStackId}
              onChange={(e) => setSelectedStackId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium bg-white"
            >
              <option value="">All Technology Stacks</option>
              {stacks.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={filterDiff}
              onChange={(e) => setFilterDiff(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium bg-white"
            >
              <option value="">All Difficulty Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {modules.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              No learning modules found. Click &ldquo;New Learning Module&rdquo; to add tutorials, videos, notes, and connect existing practice modules.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {modules.map((m) => (
                <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className="px-2 py-0.5 rounded bg-violet-50 text-[#6D28D9]">
                          {m.stack_name}
                        </span>
                        {m.category_name && (
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {m.category_name}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 capitalize">
                          {m.difficulty_level} · {m.estimated_minutes}m
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-1.5">{m.title}</h3>
                      {m.description && <p className="text-xs text-slate-600 mt-1 line-clamp-2">{m.description}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditMod(m)}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-slate-600" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMod(m.id)}
                        className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px]">
                    {m.linked_practice_module_title && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                        <Link2 className="w-3 h-3" />
                        Practice: {m.linked_practice_chapter_title || m.linked_practice_module_title}
                      </span>
                    )}
                    {m.video_url && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-medium">
                        <Video className="w-3 h-3" /> Video Attached
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STACK MODAL */}
      {showStackModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveStack} className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingStack ? "Edit Technology Stack" : "Create Technology Stack"}
              </h3>
              <button type="button" onClick={() => setShowStackModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stack Name *</label>
                <input
                  type="text"
                  required
                  value={stackName}
                  onChange={(e) => setStackName(e.target.value)}
                  placeholder="e.g., Python Development"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={stackDesc}
                  onChange={(e) => setStackDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              {!editingStack && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Initial Categories (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={stackCategoriesText}
                    onChange={(e) => setStackCategoriesText(e.target.value)}
                    placeholder={"Python Fundamentals\nFlask Development\nDjango Development\nREST API Development"}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowStackModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "save-stack"}
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                {busyKey === "save-stack" ? "Saving..." : "Save Stack"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* LEARNING MODULE MODAL */}
      {showModModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMod}
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingMod ? "Edit Learning Module" : "Create Learning Module"}
              </h3>
              <button type="button" onClick={() => setShowModModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Technology Stack *</label>
                <select
                  required
                  value={modStackId}
                  onChange={(e) => {
                    setModStackId(e.target.value);
                    setModCategoryId("");
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="">Select Stack</option>
                  {stacks.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={modCategoryId}
                  onChange={(e) => setModCategoryId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="">Unassigned / General</option>
                  {(activeFormStack?.categories || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parent_name ? `${c.parent_name} › ` : ""}
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Module Title *</label>
                <input
                  type="text"
                  required
                  value={modTitle}
                  onChange={(e) => setModTitle(e.target.value)}
                  placeholder="e.g., Flask Routing"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={modDifficulty}
                  onChange={(e) => setModDifficulty(e.target.value as "beginner" | "intermediate" | "advanced")}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Est. Minutes</label>
                <input
                  type="number"
                  min={5}
                  value={modMinutes}
                  onChange={(e) => setModMinutes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            {/* Existing Practice Module Integration */}
            <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-2">
              <div className="text-xs font-bold text-emerald-900">
                Connect Existing Practice Module (Optional)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={modPracticeModuleId}
                  onChange={(e) => {
                    setModPracticeModuleId(e.target.value);
                    setModPracticeChapterId("");
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                >
                  <option value="">No Linked Practice Subject</option>
                  {practiceIndex.map((pm) => (
                    <option key={pm.id} value={pm.id}>
                      {pm.title}
                    </option>
                  ))}
                </select>
                <select
                  value={modPracticeChapterId}
                  onChange={(e) => setModPracticeChapterId(e.target.value)}
                  disabled={!selectedPracticeMod}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white disabled:opacity-50"
                >
                  <option value="">Entire Subject (All Modules)</option>
                  {(selectedPracticeMod?.chapters || []).map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={modDesc}
                  onChange={(e) => setModDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Learning Objectives (one per line)
                </label>
                <textarea
                  rows={2}
                  value={modObjectivesText}
                  onChange={(e) => setModObjectivesText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Video Lecture URL</label>
                <input
                  type="url"
                  value={modVideoUrl}
                  onChange={(e) => setModVideoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Downloadable PDF / Resource URL</label>
                <input
                  type="url"
                  value={modResourceUrl}
                  onChange={(e) => setModResourceUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Explanation & Notes</label>
              <textarea
                rows={3}
                value={modExplanation}
                onChange={(e) => setModExplanation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Code Example</label>
                <textarea
                  rows={3}
                  value={modCodeExample}
                  onChange={(e) => setModCodeExample(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-intern-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Study Notes</label>
                <textarea
                  rows={3}
                  value={modNotes}
                  onChange={(e) => setModNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Practice Question</label>
                <textarea
                  rows={2}
                  value={modPracticeQuestion}
                  onChange={(e) => setModPracticeQuestion(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Coding Exercise Prompt</label>
                <textarea
                  rows={2}
                  value={modCodingExercise}
                  onChange={(e) => setModCodingExercise(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "save-mod"}
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                {busyKey === "save-mod" ? "Saving..." : editingMod ? "Update Module" : "Create Module"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
