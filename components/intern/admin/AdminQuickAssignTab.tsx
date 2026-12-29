"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Code2,
  Edit3,
  FolderKanban,
  Loader2,
  Rocket,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type {
  CodingProblemItem,
  InternProjectAdmin,
  InternUser,
  LearningModuleItem,
  StudentProblemProgressItem,
  StudentStackAssignmentItem,
  TechnologyStackItem,
} from "@/types/internship";

interface AdminQuickAssignTabProps {
  onChanged: () => void;
  onDoneGoToReview?: () => void;
}

interface WorkspaceEditPayload {
  student: InternUser;
  stack_assignment: StudentStackAssignmentItem | null;
  learning_assignments: Array<{
    assignment_id: string;
    module: LearningModuleItem;
  }>;
  project_assignments: Array<{
    assignment_id: string;
    project_id: string;
    project_name: string;
    status: string;
    start_date: string | null;
    due_date: string | null;
    completed_days: number;
    total_days: number;
  }>;
  problem_assignments: StudentProblemProgressItem[];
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
  const [mode, setMode] = useState<"project_track" | "existing_content" | "edit_assigned">("project_track");
  const [students, setStudents] = useState<InternUser[]>([]);
  const [stacks, setStacks] = useState<TechnologyStackItem[]>([]);
  const [projects, setProjects] = useState<InternProjectAdmin[]>([]);
  const [modules, setModules] = useState<LearningModuleItem[]>([]);
  const [problems, setProblems] = useState<CodingProblemItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Assign fields
  const [selectedInternIds, setSelectedInternIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [numDays, setNumDays] = useState("15");

  const [projName, setProjName] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [rawSchedule, setRawSchedule] = useState("");

  const [selectedStackId, setSelectedStackId] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedModuleIds, setSelectedModuleIds] = useState<string[]>([]);
  const [selectedProblemIds, setSelectedProblemIds] = useState<string[]>([]);

  // Edit Existing Assigned Work state
  const [editStudentId, setEditStudentId] = useState("");
  const [editWorkspace, setEditWorkspace] = useState<WorkspaceEditPayload | null>(null);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [editStackId, setEditStackId] = useState("");
  const [editSkill, setEditSkill] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [editStartDate, setEditStartDate] = useState("");
  const [editDuration, setEditDuration] = useState("15");
  const [editModuleIds, setEditModuleIds] = useState<string[]>([]);
  const [addProjectToStudentId, setAddProjectToStudentId] = useState("");
  const [probDayEdits, setProbDayEdits] = useState<Record<string, string>>({});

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
      const stList = sRes.students || [];
      setStudents(stList);
      setStacks(stRes.stacks || []);
      setProjects(prRes.projects || []);
      setModules(lmRes.modules || []);
      setProblems(cpRes.problems || []);
      setEditStudentId((prev) => (prev && stList.some((s) => s.id === prev) ? prev : stList[0]?.id || ""));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load setup options.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadEditWorkspace = useCallback(async (sid: string) => {
    if (!sid) {
      setEditWorkspace(null);
      return;
    }
    setLoadingEdit(true);
    try {
      const res = await internApiFetch<WorkspaceEditPayload>(`/admin/students/${sid}/workspace`);
      setEditWorkspace(res);
      setEditStackId(res.stack_assignment?.stack || "");
      setEditSkill(res.stack_assignment?.skill_level || "beginner");
      setEditStartDate(res.stack_assignment?.start_date || new Date().toISOString().slice(0, 10));
      setEditDuration(String(res.stack_assignment?.duration_days || 15));
      setEditModuleIds((res.learning_assignments || []).map((la) => la.module.id));
      const dayMap: Record<string, string> = {};
      (res.problem_assignments || []).forEach((p) => {
        dayMap[p.id] = p.day_number ? String(p.day_number) : "1";
      });
      setProbDayEdits(dayMap);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load student assignments.");
    } finally {
      setLoadingEdit(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (mode === "edit_assigned" && editStudentId) {
      loadEditWorkspace(editStudentId);
    }
  }, [mode, editStudentId, loadEditWorkspace]);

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
    if (!projName.trim() || parsedPreview.length === 0) {
      setErrorMsg("Enter a project name and paste your Day-wise task table.");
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
        `Assigned "${projName.trim()}" (${parsedPreview.length} days) to ${selectedInternIds.length} intern(s).`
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

      if (selectedProjectId) {
        await internApiFetch(`/admin/projects/${selectedProjectId}/assign`, {
          method: "POST",
          body: JSON.stringify({ intern_ids: selectedInternIds, mode: "add" }),
        });
      }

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

      setSuccessMsg(`Assigned ${daysVal}-day plan & content to ${selectedInternIds.length} intern(s).`);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Bulk assignment failed.");
    } finally {
      setSubmitting(false);
    }
  };

  // --- Edit Assigned Work Handlers ---
  const handleSaveEditedStack = async () => {
    if (!editStudentId) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await internApiFetch(`/admin/students/${editStudentId}/stack`, {
        method: "PATCH",
        body: JSON.stringify({
          stack: editStackId || null,
          skill_level: editSkill,
          start_date: editStartDate || null,
          duration_days: Math.max(1, Number(editDuration) || 15),
          scaffold_days: true,
        }),
      });
      setSuccessMsg("Updated student's stack, skill level, and internship duration.");
      await loadEditWorkspace(editStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update stack/days.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProjectAssignment = async (assignmentId: string, statusVal: string) => {
    setSubmitting(true);
    try {
      await internApiFetch(`/admin/projects/assignments/${assignmentId}/progress`, {
        method: "PATCH",
        body: JSON.stringify({ status: statusVal }),
      });
      setSuccessMsg(`Project status updated to "${statusVal}".`);
      await loadEditWorkspace(editStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update project assignment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveProjectAssignment = async (assignmentId: string) => {
    if (!window.confirm("Remove this project assignment from this student?")) return;
    setSubmitting(true);
    try {
      await internApiFetch(`/admin/projects/assignments/${assignmentId}/progress`, {
        method: "DELETE",
      });
      setSuccessMsg("Project unassigned from student.");
      await loadEditWorkspace(editStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to unassign project.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddProjectToStudent = async () => {
    if (!editStudentId || !addProjectToStudentId) return;
    setSubmitting(true);
    try {
      await internApiFetch(`/admin/projects/${addProjectToStudentId}/assign`, {
        method: "POST",
        body: JSON.stringify({ intern_ids: [editStudentId], mode: "add" }),
      });
      setAddProjectToStudentId("");
      setSuccessMsg("Project assigned to student.");
      await loadEditWorkspace(editStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to assign project.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveLearningEdits = async () => {
    if (!editStudentId) return;
    setSubmitting(true);
    try {
      await internApiFetch(`/admin/students/${editStudentId}/assign-learning`, {
        method: "POST",
        body: JSON.stringify({ learning_module_ids: editModuleIds, replace_all: true }),
      });
      setSuccessMsg("Updated assigned learning modules.");
      await loadEditWorkspace(editStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update learning modules.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProblemDay = async (progressId: string) => {
    setSubmitting(true);
    try {
      await internApiFetch(`/admin/coding-problems/progress/${progressId}`, {
        method: "PATCH",
        body: JSON.stringify({ day_number: Number(probDayEdits[progressId]) || 1 }),
      });
      setSuccessMsg("Updated coding problem day.");
      await loadEditWorkspace(editStudentId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update problem.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveProblemAssignment = async (progressId: string) => {
    setSubmitting(true);
    try {
      await internApiFetch(`/admin/coding-problems/progress/${progressId}`, { method: "DELETE" });
      setSuccessMsg("Coding problem unassigned.");
      await loadEditWorkspace(editStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to unassign problem.");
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
          <h2 className="text-xl font-bold text-slate-900">Assign & Edit Intern Work</h2>
          <p className="text-sm text-slate-600 mt-1">
            Quickly assign by number of days, or switch to Edit Assigned Work to update, replace, or remove anything you already assigned.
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
            <span>Paste Day-Wise Track (N Days)</span>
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
            <span>Assign Existing Content</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("edit_assigned")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
              mode === "edit_assigned"
                ? "bg-[#12131A] text-white"
                : "bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100"
            }`}
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Assigned Work</span>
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

      {/* ASSIGN MODES: STEP 1 PICK INTERNS + DAYS */}
      {mode !== "edit_assigned" && (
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
      )}

      {/* MODE 1: PASTE TRACK */}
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

      {/* MODE 2: EXISTING CONTENT */}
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
                {modules.map((m) => (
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
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                <Code2 className="w-4 h-4 inline mr-1" />
                Coding Problems ({selectedProblemIds.length} selected)
              </label>
              <div className="max-h-44 overflow-y-auto border border-slate-200 rounded-xl p-3 space-y-2">
                {problems.map((p) => (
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
                ))}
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

      {/* MODE 3: EDIT EXISTING ASSIGNED WORK */}
      {mode === "edit_assigned" && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center gap-4">
            <label className="text-sm font-bold text-slate-900">Select Intern to Edit:</label>
            <select
              value={editStudentId}
              onChange={(e) => setEditStudentId(e.target.value)}
              className="flex-1 max-w-md px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
            >
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.full_name} (@{st.username})
                </option>
              ))}
            </select>
          </div>

          {loadingEdit ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
            </div>
          ) : editWorkspace ? (
            <div className="space-y-5">
              {/* 1. Edit Stack / Days / Start Date */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="text-base font-bold text-slate-900">Edit Stack, Start Date & Total Days</div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <select
                    value={editStackId}
                    onChange={(e) => setEditStackId(e.target.value)}
                    className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="">General / No Stack</option>
                    {stacks.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={editSkill}
                    onChange={(e) => setEditSkill(e.target.value as "beginner" | "intermediate" | "advanced")}
                    className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                  <input
                    type="date"
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                    className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    placeholder="Days"
                    className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSaveEditedStack}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Stack & Days</span>
                </button>
              </div>

              {/* 2. Edit Assigned Projects */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-base font-bold text-slate-900">
                    Assigned Projects ({editWorkspace.project_assignments.length})
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={addProjectToStudentId}
                      onChange={(e) => setAddProjectToStudentId(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="">Add Another Project...</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddProjectToStudent}
                      disabled={!addProjectToStudentId || submitting}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {editWorkspace.project_assignments.length === 0 ? (
                  <p className="text-sm text-slate-500">No projects currently assigned.</p>
                ) : (
                  <div className="space-y-3">
                    {editWorkspace.project_assignments.map((pa) => (
                      <div
                        key={pa.assignment_id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-sm font-bold text-slate-900">{pa.project_name}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Progress: {pa.completed_days}/{pa.total_days} days
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={pa.status}
                            onChange={(e) => handleUpdateProjectAssignment(pa.assignment_id, e.target.value)}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="paused">Paused</option>
                            <option value="completed">Completed</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleRemoveProjectAssignment(pa.assignment_id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-sm font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Edit Assigned Learning Modules */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-base font-bold text-slate-900">
                    Assigned Learning Modules ({editModuleIds.length})
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveLearningEdits}
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-sm font-semibold cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Module Changes</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto border border-slate-200 rounded-xl p-3">
                  {modules.map((m) => (
                    <label key={m.id} className="flex items-center gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editModuleIds.includes(m.id)}
                        onChange={(e) =>
                          setEditModuleIds((prev) =>
                            e.target.checked ? [...prev, m.id] : prev.filter((id) => id !== m.id)
                          )
                        }
                        className="w-4 h-4 accent-[#6D28D9]"
                      />
                      <span>{m.title}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 4. Edit Assigned Coding Problems */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="text-base font-bold text-slate-900">
                  Assigned Coding Problems ({editWorkspace.problem_assignments.length})
                </div>
                {editWorkspace.problem_assignments.length === 0 ? (
                  <p className="text-sm text-slate-500">No coding problems assigned yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {editWorkspace.problem_assignments.map((pp) => (
                      <div
                        key={pp.id}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="text-sm font-semibold text-slate-900">{pp.problem_detail.title}</div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-500">Day #</span>
                          <input
                            type="number"
                            min={1}
                            value={probDayEdits[pp.id] ?? "1"}
                            onChange={(e) =>
                              setProbDayEdits((prev) => ({ ...prev, [pp.id]: e.target.value }))
                            }
                            className="w-16 px-2 py-1 rounded-lg border border-slate-300 text-sm bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateProblemDay(pp.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveProblemAssignment(pp.id)}
                            className="p-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
