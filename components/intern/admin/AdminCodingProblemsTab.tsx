"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Code2, Edit3, Layers, Loader2, Plus, Send, Trash2, X } from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type {
  CodingProblemItem,
  DailyProblemSetItem,
  InternUser,
  TechnologyStackItem,
} from "@/types/internship";

interface AdminCodingProblemsTabProps {
  onChanged: () => void;
}

export function AdminCodingProblemsTab({ onChanged }: AdminCodingProblemsTabProps) {
  const [problems, setProblems] = useState<CodingProblemItem[]>([]);
  const [sets, setSets] = useState<DailyProblemSetItem[]>([]);
  const [stacks, setStacks] = useState<TechnologyStackItem[]>([]);
  const [students, setStudents] = useState<InternUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Filters
  const [filterStack, setFilterStack] = useState("");
  const [filterLang, setFilterLang] = useState("");
  const [filterDiff, setFilterDiff] = useState("");

  // Problem modal
  const [showProbModal, setShowProbModal] = useState(false);
  const [editingProb, setEditingProb] = useState<CodingProblemItem | null>(null);
  const [probTitle, setProbTitle] = useState("");
  const [probStack, setProbStack] = useState("");
  const [probLang, setProbLang] = useState("Python");
  const [probTopic, setProbTopic] = useState("Fundamentals");
  const [probDiff, setProbDiff] = useState<"easy" | "medium" | "hard">("easy");
  const [probSkill, setProbSkill] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [probPoints, setProbPoints] = useState("10");
  const [probStmt, setProbStmt] = useState("");
  const [probInput, setProbInput] = useState("");
  const [probOutput, setProbOutput] = useState("");
  const [probConstraints, setProbConstraints] = useState("");
  const [probSampleIn, setProbSampleIn] = useState("");
  const [probSampleOut, setProbSampleOut] = useState("");
  const [probExplanation, setProbExplanation] = useState("");
  const [probExpectedReq, setProbExpectedReq] = useState("");

  // Problem set modal
  const [showSetModal, setShowSetModal] = useState(false);
  const [setTitle, setSetTitle] = useState("");
  const [setStack, setSetStack] = useState("");
  const [setDesc, setSetDesc] = useState("");
  const [setProbIds, setSetProbIds] = useState<string[]>([]);

  // Bulk assign modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignStudentIds, setAssignStudentIds] = useState<string[]>([]);
  const [assignProbIds, setAssignProbIds] = useState<string[]>([]);
  const [assignSetId, setAssignSetId] = useState("");
  const [assignDay, setAssignDay] = useState("1");
  const [assignDueDate, setAssignDueDate] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filterStack) qs.set("stack_id", filterStack);
      if (filterLang) qs.set("language", filterLang);
      if (filterDiff) qs.set("difficulty", filterDiff);
      const q = qs.toString() ? `?${qs.toString()}` : "";

      const [pRes, sRes, stRes, uRes] = await Promise.all([
        internApiFetch<{ problems: CodingProblemItem[] }>(`/admin/coding-problems${q}`),
        internApiFetch<{ problem_sets: DailyProblemSetItem[] }>("/admin/problem-sets"),
        internApiFetch<{ stacks: TechnologyStackItem[] }>("/admin/stacks"),
        internApiFetch<{ students: InternUser[] }>("/admin/students"),
      ]);
      setProblems(pRes.problems || []);
      setSets(sRes.problem_sets || []);
      setStacks(stRes.stacks || []);
      setStudents(uRes.students || []);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load coding problem bank.");
    } finally {
      setLoading(false);
    }
  }, [filterStack, filterLang, filterDiff]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreateProblem = () => {
    setEditingProb(null);
    setProbTitle("");
    setProbStack(filterStack || "");
    setProbLang("Python");
    setProbTopic("Strings");
    setProbDiff("easy");
    setProbSkill("beginner");
    setProbPoints("10");
    setProbStmt("");
    setProbInput("");
    setProbOutput("");
    setProbConstraints("");
    setProbSampleIn("");
    setProbSampleOut("");
    setProbExplanation("");
    setProbExpectedReq("");
    setShowProbModal(true);
  };

  const openEditProblem = (p: CodingProblemItem) => {
    setEditingProb(p);
    setProbTitle(p.title);
    setProbStack(p.stack || "");
    setProbLang(p.language);
    setProbTopic(p.topic);
    setProbDiff(p.difficulty_level);
    setProbSkill(p.skill_level);
    setProbPoints(String(p.points_reward));
    setProbStmt(p.problem_statement);
    setProbInput(p.input_description);
    setProbOutput(p.output_description);
    setProbConstraints(p.constraints);
    setProbSampleIn(p.sample_input);
    setProbSampleOut(p.sample_output);
    setProbExplanation(p.explanation);
    setProbExpectedReq(p.expected_solution_requirements);
    setShowProbModal(true);
  };

  const handleSaveProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!probTitle.trim() || !probStmt.trim()) return;
    setBusyKey("save-prob");
    setErrorMsg(null);
    try {
      const payload = {
        stack: probStack || null,
        language: probLang.trim(),
        topic: probTopic.trim(),
        title: probTitle.trim(),
        difficulty_level: probDiff,
        skill_level: probSkill,
        points_reward: Math.max(0, Number(probPoints) || 10),
        problem_statement: probStmt.trim(),
        input_description: probInput.trim(),
        output_description: probOutput.trim(),
        constraints: probConstraints.trim(),
        sample_input: probSampleIn.trim(),
        sample_output: probSampleOut.trim(),
        explanation: probExplanation.trim(),
        expected_solution_requirements: probExpectedReq.trim(),
      };

      if (editingProb) {
        await internApiFetch(`/admin/coding-problems/${editingProb.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setSuccessMsg("Coding problem updated.");
      } else {
        await internApiFetch("/admin/coding-problems", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccessMsg("Coding problem added to bank.");
      }
      setShowProbModal(false);
      await loadAll();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save coding problem.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteProblem = async (id: string) => {
    if (!window.confirm("Delete this coding problem?")) return;
    try {
      await internApiFetch(`/admin/coding-problems/${id}`, { method: "DELETE" });
      await loadAll();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete problem.");
    }
  };

  const handleSaveSet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setTitle.trim()) return;
    setBusyKey("save-set");
    try {
      await internApiFetch("/admin/problem-sets", {
        method: "POST",
        body: JSON.stringify({
          title: setTitle.trim(),
          stack: setStack || null,
          description: setDesc.trim(),
          problem_ids: setProbIds,
        }),
      });
      setShowSetModal(false);
      setSetTitle("");
      setSetProbIds([]);
      setSuccessMsg("Daily problem set created.");
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to create problem set.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (assignStudentIds.length === 0 || (assignProbIds.length === 0 && !assignSetId)) {
      setErrorMsg("Select at least one student and one problem or problem set.");
      return;
    }
    setBusyKey("assign-prob");
    try {
      const res = await internApiFetch<{ detail: string }>("/admin/coding-problems/assign", {
        method: "POST",
        body: JSON.stringify({
          intern_ids: assignStudentIds,
          problem_ids: assignProbIds,
          problem_set_id: assignSetId || null,
          day_number: assignDay ? Number(assignDay) : null,
          due_date: assignDueDate || null,
        }),
      });
      setShowAssignModal(false);
      setSuccessMsg(res.detail);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Assignment failed.");
    } finally {
      setBusyKey(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterStack}
            onChange={(e) => setFilterStack(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option value="">All Stacks</option>
            {stacks.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            value={filterLang}
            onChange={(e) => setFilterLang(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option value="">All Languages</option>
            {["Python", "Java", "JavaScript", "SQL", "C++"].map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <select
            value={filterDiff}
            onChange={(e) => setFilterDiff(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setAssignProbIds([]);
              setAssignSetId("");
              setAssignStudentIds([]);
              setShowAssignModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Assign to Interns</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSetModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>New Problem Set ({sets.length})</span>
          </button>
          <button
            type="button"
            onClick={openCreateProblem}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Coding Problem</span>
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

      {/* Problem Sets Strip */}
      {sets.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Daily Problem Sets
          </div>
          <div className="flex flex-wrap gap-2">
            {sets.map((ps) => (
              <div
                key={ps.id}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{ps.title}</div>
                  <div className="text-[11px] text-slate-500">{ps.problems.length} questions</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAssignSetId(ps.id);
                    setAssignProbIds([]);
                    setShowAssignModal(true);
                  }}
                  className="px-2 py-1 rounded bg-[#6D28D9] text-white text-[11px] font-semibold cursor-pointer"
                >
                  Assign
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Problems Grid */}
      {problems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
          No coding problems in the bank yet. Add questions organized by language, topic, and difficulty.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {problems.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded bg-[#12131A] text-white">{p.language}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">{p.topic}</span>
                    <span
                      className={`px-2 py-0.5 rounded capitalize ${
                        p.difficulty_level === "easy"
                          ? "bg-emerald-50 text-emerald-700"
                          : p.difficulty_level === "medium"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {p.difficulty_level}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-violet-50 text-[#6D28D9]">+{p.points_reward} pts</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1.5">{p.title}</h3>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditProblem(p)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-slate-600" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProblem(p.id)}
                    className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-600 line-clamp-2 whitespace-pre-line">{p.problem_statement}</p>
            </div>
          ))}
        </div>
      )}

      {/* CREATE/EDIT PROBLEM MODAL */}
      {showProbModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProblem}
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingProb ? "Edit Coding Problem" : "Create Coding Problem"}
              </h3>
              <button type="button" onClick={() => setShowProbModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Problem Title *</label>
                <input
                  type="text"
                  required
                  value={probTitle}
                  onChange={(e) => setProbTitle(e.target.value)}
                  placeholder="e.g., Reverse a String"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stack</label>
                <select
                  value={probStack}
                  onChange={(e) => setProbStack(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="">General</option>
                  {stacks.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Language</label>
                <input
                  type="text"
                  value={probLang}
                  onChange={(e) => setProbLang(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Topic</label>
                <input
                  type="text"
                  value={probTopic}
                  onChange={(e) => setProbTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={probDiff}
                  onChange={(e) => setProbDiff(e.target.value as "easy" | "medium" | "hard")}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Skill Level</label>
                <select
                  value={probSkill}
                  onChange={(e) => setProbSkill(e.target.value as "beginner" | "intermediate" | "advanced")}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Points</label>
                <input
                  type="number"
                  min={0}
                  value={probPoints}
                  onChange={(e) => setProbPoints(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Problem Statement *</label>
              <textarea
                rows={3}
                required
                value={probStmt}
                onChange={(e) => setProbStmt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Input Description</label>
                <textarea
                  rows={2}
                  value={probInput}
                  onChange={(e) => setProbInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Output Description</label>
                <textarea
                  rows={2}
                  value={probOutput}
                  onChange={(e) => setProbOutput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sample Input</label>
                <textarea
                  rows={2}
                  value={probSampleIn}
                  onChange={(e) => setProbSampleIn(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-intern-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sample Output</label>
                <textarea
                  rows={2}
                  value={probSampleOut}
                  onChange={(e) => setProbSampleOut(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-intern-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Constraints</label>
                <input
                  type="text"
                  value={probConstraints}
                  onChange={(e) => setProbConstraints(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Expected Solution Requirements</label>
                <input
                  type="text"
                  value={probExpectedReq}
                  onChange={(e) => setProbExpectedReq(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Explanation</label>
              <textarea
                rows={2}
                value={probExplanation}
                onChange={(e) => setProbExplanation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowProbModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "save-prob"}
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                {busyKey === "save-prob" ? "Saving..." : "Save Problem"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* NEW PROBLEM SET MODAL */}
      {showSetModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveSet} className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Create Daily Problem Set</h3>
              <button type="button" onClick={() => setShowSetModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <input
              type="text"
              required
              value={setTitle}
              onChange={(e) => setSetTitle(e.target.value)}
              placeholder="e.g., Day 03 – Python Coding Problems"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <select
              value={setStack}
              onChange={(e) => setSetStack(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="">All / General Stack</option>
              {stacks.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              value={setDesc}
              onChange={(e) => setSetDesc(e.target.value)}
              placeholder="Description..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1">
              {problems.map((p) => (
                <label key={p.id} className="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-50 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={setProbIds.includes(p.id)}
                    onChange={(e) =>
                      setSetProbIds((prev) =>
                        e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                      )
                    }
                  />
                  <span className="font-medium text-slate-900">{p.title}</span>
                  <span className="text-[10px] text-slate-500 capitalize">({p.difficulty_level})</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSetModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "save-set"}
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                Create Set
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ASSIGN PROBLEMS MODAL */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAssignSubmit}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Assign Coding Problems to Interns</h3>
              <button type="button" onClick={() => setShowAssignModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Internship Day</label>
                <input
                  type="number"
                  min={1}
                  value={assignDay}
                  onChange={(e) => setAssignDay(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={assignDueDate}
                  onChange={(e) => setAssignDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Students *</label>
              <div className="max-h-32 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1">
                {students.map((st) => (
                  <label key={st.id} className="flex items-center gap-2 px-2 py-1 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={assignStudentIds.includes(st.id)}
                      onChange={(e) =>
                        setAssignStudentIds((prev) =>
                          e.target.checked ? [...prev, st.id] : prev.filter((id) => id !== st.id)
                        )
                      }
                    />
                    <span className="font-medium text-slate-900">{st.full_name}</span>
                    <span className="text-slate-500">@{st.username}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Problem Set (Optional)</label>
              <select
                value={assignSetId}
                onChange={(e) => setAssignSetId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              >
                <option value="">Select individual problems below</option>
                {sets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.problems.length} questions)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Individual Problems</label>
              <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1">
                {problems.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 px-2 py-1 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={assignProbIds.includes(p.id)}
                      onChange={(e) =>
                        setAssignProbIds((prev) =>
                          e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                        )
                      }
                    />
                    <span>{p.title}</span>
                    <span className="text-[10px] text-slate-500">({p.difficulty_level})</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "assign-prob"}
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                Assign Problems
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
