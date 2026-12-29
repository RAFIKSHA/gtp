"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Code2,
  FolderKanban,
  Loader2,
  Rocket,
  Users,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type {
  CodingProblemItem,
  InternProjectAdmin,
  InternUser,
  LearningModuleItem,
  TechnologyStackItem,
} from "@/types/internship";

interface AdminQuickAssignTabProps {
  onChanged: () => void;
  onDoneGoToReview?: () => void;
}

function parseRowsCount(text: string): Array<{ day: number; title: string; output: string }> {
  const out: Array<{ day: number; title: string; output: string }> = [];
  let autoDay = 1;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || /^[|\-\s:]+$/.test(line)) continue;
    const cols = line.includes("\t")
      ? line.split("\t").map((c) => c.trim()).filter(Boolean)
      : line.includes("|")
      ? line.replace(/^\|+|\|+$/g, "").split("|").map((c) => c.trim())
      : line.split(/\s{2,}/).map((c) => c.trim()).filter(Boolean);
    if (!cols.length) continue;
    const first = cols[0].toLowerCase();
    if (first === "day" || first === "day #" || (cols[1] && cols[1].toLowerCase().includes("assigned task"))) {
      continue;
    }
    const m = first.match(/^(?:day\s*)?0*(\d+)$/);
    const day = m && cols.length >= 2 ? Number(m[1]) : autoDay;
    const title = m && cols.length >= 2 ? cols[1] : cols[0];
    const output = m && cols.length >= 2 ? cols[2] || "" : cols[1] || "";
    if (!title) continue;
    out.push({ day, title, output });
    autoDay = Math.max(autoDay + 1, day + 1);
  }
  return out;
}

export function AdminQuickAssignTab({ onChanged, onDoneGoToReview }: AdminQuickAssignTabProps) {
  const [mode, setMode] = useState<"project_track" | "existing_content">("project_track");
  const [students, setStudents] = useState<InternUser[]>([]);
  const [stacks, setStacks] = useState<TechnologyStackItem[]>([]);
  const [projects, setProjects] = useState<InternProjectAdmin[]>([]);
  const [modules, setModules] = useState<LearningModuleItem[]>([]);
  const [problems, setProblems] = useState<CodingProblemItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Common selection
  const [selectedInternIds, setSelectedInternIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [numDays, setNumDays] = useState("15");

  // Mode 1: Quick Project Track
  const [projName, setProjName] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [rawSchedule, setRawSchedule] = useState("");

  // Mode 2: Existing Content Bulk Assign
  const [selectedStackId, setSelectedStackId] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedModuleIds, setSelectedModuleIds] = useState<string[]>([]);
  const [selectedProblemIds, setSelectedProblemIds] = useState<string[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, stRes, prRes, lmRes, cpRes] = await Promise.all([
        internApiFetch<{ students: InternUser[] }>("/admin/students"),
        internApiFetch<{ stacks: TechnologyStackItem[] }>("/admin/stacks"),
        internApiFetch<{ projects: InternProjectAdmin[] }>("/admin/projects"),
        internApiFetch<{ modules: LearningModuleItem[] }>("/admin/learning-modules"),
        internApiFetch<{ problems: CodingProblemItem[] }>("/admin/coding-problems"),
      ]);
      setStudents(sRes.students || []);
      setStacks(stRes.stacks || []);
      setProjects(prRes.projects || []);
      setModules(lmRes.modules || []);
      setProblems(cpRes.problems || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load setup options.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleAllInterns = () => {
    if (selectedInternIds.length === students.length) {
      setSelectedInternIds([]);
    } else {
      setSelectedInternIds(students.map((s) => s.id));
    }
  };

  const parsedPreview = parseRowsCount(rawSchedule);

  const handleAssignProjectTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedInternIds.length === 0) {
      setErrorMsg("Select at least one intern first.");
      return;
    }
    if (!projName.trim()) {
      setErrorMsg("Enter a project name.");
      return;
    }
    if (parsedPreview.length === 0) {
      setErrorMsg("Paste your Day-wise task table (Day | Task | Expected output).");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await internApiFetch("/admin/projects", {
        method: "POST",
        body: JSON.stringify({
          name: projName.trim(),
          description: projDesc.trim(),
          start_date: startDate || null,
          duration_days: Math.max(parsedPreview.length, Number(numDays) || parsedPreview.length),
          raw_schedule: rawSchedule,
          assigned_intern_ids: selectedInternIds,
        }),
      });
      setSuccessMsg(
        `Assigned "${projName.trim()}" (${parsedPreview.length} days) to ${selectedInternIds.length} intern(s). Day 01 is unlocked; Days 02+ are locked.`
      );
      setProjName("");
      setProjDesc("");
      setRawSchedule("");
      await loadData();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to create & assign project.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignExistingContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedInternIds.length === 0) {
      setErrorMsg("Select at least one intern first.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const daysVal = Math.max(1, Number(numDays) || 15);
      // 1. Set calendar days & stack per student
      await Promise.all(
        selectedInternIds.map((sid) =>
          internApiFetch(`/admin/students/${sid}/stack`, {
            method: "PATCH",
            body: JSON.stringify({
              stack: selectedStackId || null,
              start_date: startDate || null,
              duration_days: daysVal,
              scaffold_days: true,
            }),
          })
        )
      );

      // 2. Assign existing project if picked
      if (selectedProjectId) {
        await internApiFetch(`/admin/projects/${selectedProjectId}/assign`, {
          method: "POST",
          body: JSON.stringify({ intern_ids: selectedInternIds, mode: "add" }),
        });
      }

      // 3. Assign learning modules if picked
      if (selectedModuleIds.length > 0) {
        await Promise.all(
          selectedInternIds.map((sid) =>
            internApiFetch(`/admin/students/${sid}/assign-learning`, {
              method: "POST",
              body: JSON.stringify({ learning_module_ids: selectedModuleIds }),
            })
          )
        );
      }

      // 4. Assign coding problems if picked
      if (selectedProblemIds.length > 0) {
        await internApiFetch("/admin/coding-problems/assign", {
          method: "POST",
          body: JSON.stringify({
            intern_ids: selectedInternIds,
            problem_ids: selectedProblemIds,
            day_number: 1,
          }),
        });
      }

      setSuccessMsg(
        `Assigned ${daysVal}-day plan & selected content to ${selectedInternIds.length} intern(s). Now just review their work!`
      );
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Bulk assignment failed.");
    } finally {
      setSubmitting(false);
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
    <div className="space-y-6 max-w-5xl">
      {/* Mode Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">1-Step Assign by Number of Days</h2>
          <p className="text-sm text-slate-600 mt-1">
            Select interns, set how many days, add content once, and assign. After this you only need to review submissions.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setMode("project_track")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
              mode === "project_track"
                ? "bg-[#6D28D9] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>Paste Day-Wise Track (15 / N Days)</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("existing_content")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
              mode === "existing_content"
                ? "bg-[#6D28D9] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Select Existing Content & Days</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800 font-medium">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 font-medium flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            {successMsg}
          </span>
          {onDoneGoToReview && (
            <button
              type="button"
              onClick={onDoneGoToReview}
              className="px-4 py-1.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
            >
              Go to Review →
            </button>
          )}
        </div>
      )}

      {/* Step 1: Pick Interns + Days + Start Date */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Users className="w-5 h-5 text-[#6D28D9]" />
            <span>Step 1: Select Interns & Number of Days</span>
          </div>
          <button
            type="button"
            onClick={toggleAllInterns}
            className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {selectedInternIds.length === students.length ? "Clear All" : `Select All (${students.length})`}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto">
          {students.map((st) => {
            const checked = selectedInternIds.includes(st.id);
            return (
              <label
                key={st.id}
                className={`flex items-center gap-3 p-3 rounded-xl border text-sm cursor-pointer transition-colors ${
                  checked ? "bg-violet-50 border-[#6D28D9]" : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    setSelectedInternIds((prev) =>
                      e.target.checked ? [...prev, st.id] : prev.filter((id) => id !== st.id)
                    )
                  }
                  className="w-4 h-4 accent-[#6D28D9]"
                />
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">{st.full_name}</div>
                  <div className="text-xs text-slate-500 truncate">@{st.username}</div>
                </div>
              </label>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Number of Days</label>
            <div className="flex flex-wrap gap-2">
              {["15", "20", "30", "45"].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setNumDays(d)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold border cursor-pointer ${
                    numDays === d
                      ? "bg-[#12131A] border-[#12131A] text-white"
                      : "bg-white border-slate-300 text-slate-700"
                  }`}
                >
                  {d} Days
                </button>
              ))}
              <input
                type="number"
                min={1}
                value={numDays}
                onChange={(e) => setNumDays(e.target.value)}
                className="w-24 px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Start Date</label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mode 1: Paste Track */}
      {mode === "project_track" && (
        <form onSubmit={handleAssignProjectTrack} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="text-base font-bold text-slate-900">Step 2: Paste Daily Schedule & Assign</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Project / Track Title *</label>
              <input
                type="text"
                required
                value={projName}
                onChange={(e) => setProjName(e.target.value)}
                placeholder="e.g., GATE Portal Content Development"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Short Description (Optional)</label>
              <input
                type="text"
                value={projDesc}
                onChange={(e) => setProjDesc(e.target.value)}
                placeholder="15-day practical work track"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Paste Day | Assigned Task | Expected Output *
              </label>
              {parsedPreview.length > 0 && (
                <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
                  {parsedPreview.length} Days Ready
                </span>
              )}
            </div>
            <textarea
              rows={8}
              required
              value={rawSchedule}
              onChange={(e) => {
                setRawSchedule(e.target.value);
                const c = parseRowsCount(e.target.value).length;
                if (c > 0) setNumDays(String(c));
              }}
              placeholder={"Day\tAssigned task\tExpected output\n01\tGATE portal audit + content structure\tExisting content audit\n02\tGATE CSE syllabus\tAll subjects, topics, subtopics"}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-intern-mono"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold cursor-pointer shadow-sm"
          >
            <Rocket className="w-4 h-4" />
            <span>{submitting ? "Assigning..." : "Create & Assign Track Now"}</span>
          </button>
        </form>
      )}

      {/* Mode 2: Existing Content */}
      {mode === "existing_content" && (
        <form onSubmit={handleAssignExistingContent} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="text-base font-bold text-slate-900">Step 2: Select Content to Assign</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Technology Stack (Optional)</label>
              <select
                value={selectedStackId}
                onChange={(e) => setSelectedStackId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">Keep current / General</option>
                {stacks.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Project from Bank (Optional)</label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">No Project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.duration_days} Days)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Learning Modules ({selectedModuleIds.length} selected)
              </label>
              <div className="max-h-44 overflow-y-auto border border-slate-200 rounded-xl p-3 space-y-2">
                {modules.length === 0 ? (
                  <p className="text-sm text-slate-400">No learning modules created yet.</p>
                ) : (
                  modules.map((m) => (
                    <label key={m.id} className="flex items-center gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedModuleIds.includes(m.id)}
                        onChange={(e) =>
                          setSelectedModuleIds((prev) =>
                            e.target.checked ? [...prev, m.id] : prev.filter((id) => id !== m.id)
                          )
                        }
                        className="w-4 h-4 accent-[#6D28D9]"
                      />
                      <span>{m.title}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                <Code2 className="w-4 h-4 inline mr-1" />
                Coding Problems ({selectedProblemIds.length} selected)
              </label>
              <div className="max-h-44 overflow-y-auto border border-slate-200 rounded-xl p-3 space-y-2">
                {problems.length === 0 ? (
                  <p className="text-sm text-slate-400">No coding problems created yet.</p>
                ) : (
                  problems.map((p) => (
                    <label key={p.id} className="flex items-center gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedProblemIds.includes(p.id)}
                        onChange={(e) =>
                          setSelectedProblemIds((prev) =>
                            e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                          )
                        }
                        className="w-4 h-4 accent-[#6D28D9]"
                      />
                      <span>{p.title}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold cursor-pointer shadow-sm"
          >
            <Rocket className="w-4 h-4" />
            <span>{submitting ? "Assigning..." : "Assign Selected Content"}</span>
          </button>
        </form>
      )}
    </div>
  );
}
