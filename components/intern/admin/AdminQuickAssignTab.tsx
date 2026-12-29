"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  Edit3,
  FolderKanban,
  Loader2,
  Plus,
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

interface SyllabusChapterRef {
  id: string;
  title: string;
  order_index?: number;
  step_count?: number;
}

interface SyllabusSubjectRef {
  id: string;
  title: string;
  track: string;
  estimated_hours?: number;
  chapters: SyllabusChapterRef[];
}

interface SyllabusDayDraft {
  day_number: number;
  title: string;
  syllabus_subject_id: string;
  syllabus_chapter_ids: string[];
  start_time: string;
  end_time: string;
  learning_duration_minutes: number;
  timing_note: string;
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
  const [mode, setMode] = useState<
    "syllabus_timing" | "project_track" | "existing_content" | "edit_assigned"
  >("syllabus_timing");
  const [students, setStudents] = useState<InternUser[]>([]);
  const [stacks, setStacks] = useState<TechnologyStackItem[]>([]);
  const [projects, setProjects] = useState<InternProjectAdmin[]>([]);
  const [modules, setModules] = useState<LearningModuleItem[]>([]);
  const [problems, setProblems] = useState<CodingProblemItem[]>([]);
  const [syllabusSubjects, setSyllabusSubjects] = useState<SyllabusSubjectRef[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Assign fields
  const [selectedInternIds, setSelectedInternIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [numDays, setNumDays] = useState("15");

  // Syllabus + Day-Wise Timing fields
  const [defaultStartTime, setDefaultStartTime] = useState("10:00");
  const [defaultEndTime, setDefaultEndTime] = useState("12:00");
  const [defaultDurationMins, setDefaultDurationMins] = useState("120");
  const [defaultTimingNote, setDefaultTimingNote] = useState("2 hrs Daily Concept + Lab");
  const [pickedSubjectIds, setPickedSubjectIds] = useState<string[]>([]);
  const [syllabusDays, setSyllabusDays] = useState<SyllabusDayDraft[]>([]);
  const [unlockScheduledChapters, setUnlockScheduledChapters] = useState(true);
  const [replaceExistingSchedule, setReplaceExistingSchedule] = useState(false);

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
      const [sRes, stRes, prRes, lmRes, cpRes, sylRes] = await Promise.all([
        internApiFetch<{ students: InternUser[] }>("/admin/students"),
        internApiFetch<{ stacks: TechnologyStackItem[] }>("/admin/stacks"),
        internApiFetch<{ projects: InternProjectAdmin[] }>("/admin/projects"),
        internApiFetch<{ modules: LearningModuleItem[] }>("/admin/learning-modules"),
        internApiFetch<{ problems: CodingProblemItem[] }>("/admin/coding-problems"),
        internApiFetch<{ practice_modules: SyllabusSubjectRef[] }>("/admin/practice-modules-index"),
      ]);
      const stList = sRes.students || [];
      setStudents(stList);
      setStacks(stRes.stacks || []);
      setProjects(prRes.projects || []);
      setModules(lmRes.modules || []);
      setProblems(cpRes.problems || []);
      setSyllabusSubjects(sylRes.practice_modules || []);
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

  const buildSyllabusDraft = (granularity: "chapters" | "subjects") => {
    const chosen =
      pickedSubjectIds.length > 0
        ? syllabusSubjects.filter((s) => pickedSubjectIds.includes(s.id))
        : syllabusSubjects;
    const dur = Math.max(15, Number(defaultDurationMins) || 120);
    const rows: SyllabusDayDraft[] = [];
    let day = 1;

    if (granularity === "subjects") {
      for (const subj of chosen) {
        rows.push({
          day_number: day++,
          title: subj.title,
          syllabus_subject_id: subj.id,
          syllabus_chapter_ids: subj.chapters.map((c) => c.id),
          start_time: defaultStartTime,
          end_time: defaultEndTime,
          learning_duration_minutes: dur,
          timing_note: defaultTimingNote,
        });
      }
    } else {
      for (const subj of chosen) {
        if (subj.chapters.length === 0) {
          rows.push({
            day_number: day++,
            title: subj.title,
            syllabus_subject_id: subj.id,
            syllabus_chapter_ids: [],
            start_time: defaultStartTime,
            end_time: defaultEndTime,
            learning_duration_minutes: dur,
            timing_note: defaultTimingNote,
          });
        } else {
          for (const ch of subj.chapters) {
            rows.push({
              day_number: day++,
              title: `${subj.title.split(":")[0]}: ${ch.title}`,
              syllabus_subject_id: subj.id,
              syllabus_chapter_ids: [ch.id],
              start_time: defaultStartTime,
              end_time: defaultEndTime,
              learning_duration_minutes: dur,
              timing_note: defaultTimingNote,
            });
          }
        }
      }
    }

    setSyllabusDays(rows);
    if (rows.length > 0) setNumDays(String(rows.length));
  };

  const addBlankSyllabusDay = () => {
    const nextDay =
      syllabusDays.length > 0
        ? Math.max(...syllabusDays.map((d) => d.day_number)) + 1
        : 1;
    const firstSubj = syllabusSubjects[0];
    setSyllabusDays((prev) => [
      ...prev,
      {
        day_number: nextDay,
        title: firstSubj ? firstSubj.title : `Day ${String(nextDay).padStart(2, "0")}`,
        syllabus_subject_id: firstSubj?.id || "",
        syllabus_chapter_ids: firstSubj?.chapters[0] ? [firstSubj.chapters[0].id] : [],
        start_time: defaultStartTime,
        end_time: defaultEndTime,
        learning_duration_minutes: Math.max(15, Number(defaultDurationMins) || 120),
        timing_note: defaultTimingNote,
      },
    ]);
  };

  const handleAssignSyllabusPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedInternIds.length === 0) {
      setErrorMsg("Select at least one intern first.");
      return;
    }
    if (syllabusDays.length === 0) {
      setErrorMsg("Generate or add at least one day row below before saving.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await internApiFetch<{ detail: string }>("/admin/schedule/assign-syllabus", {
        method: "POST",
        body: JSON.stringify({
          intern_ids: selectedInternIds,
          start_date: startDate || null,
          default_start_time: defaultStartTime,
          default_end_time: defaultEndTime,
          default_duration_minutes: Math.max(15, Number(defaultDurationMins) || 120),
          default_timing_note: defaultTimingNote,
          replace_existing: replaceExistingSchedule,
          unlock_chapters: unlockScheduledChapters,
          days: syllabusDays,
        }),
      });
      setSuccessMsg(res.detail);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to assign daily syllabus plan.");
    } finally {
      setSubmitting(false);
    }
  };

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
            onClick={() => setMode("syllabus_timing")}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
              mode === "syllabus_timing"
                ? "bg-[#6D28D9] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Syllabus + Day-Wise Timing</span>
          </button>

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
            <span>Paste Project Track (N Days)</span>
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
            <span>Assign Problems &amp; Projects</span>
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

      {/* MODE 0: SYLLABUS + DAY-WISE TIMING */}
      {mode === "syllabus_timing" && (
        <form onSubmit={handleAssignSyllabusPlan} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Step 2: Connect Syllabus Subjects &amp; Set Day-Wise Timing
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Pick subjects from the 15-subject syllabus, set daily learning slot &amp; duration, and auto-build your day-wise calendar.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => buildSyllabusDraft("chapters")}
                className="px-3.5 py-2 rounded-xl bg-violet-50 border border-violet-200 text-xs font-bold text-[#6D28D9] hover:bg-violet-100 cursor-pointer"
              >
                Auto-Build (1 Chapter / Day)
              </button>
              <button
                type="button"
                onClick={() => buildSyllabusDraft("subjects")}
                className="px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-200 cursor-pointer"
              >
                Auto-Build (1 Subject / Day)
              </button>
            </div>
          </div>

          {/* Daily Slot Timing Defaults */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Daily Start Time</label>
              <input
                type="time"
                value={defaultStartTime}
                onChange={(e) => setDefaultStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Daily End Time</label>
              <input
                type="time"
                value={defaultEndTime}
                onChange={(e) => setDefaultEndTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (mins)</label>
              <input
                type="number"
                min={15}
                step={15}
                value={defaultDurationMins}
                onChange={(e) => setDefaultDurationMins(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Timing Note</label>
              <input
                type="text"
                value={defaultTimingNote}
                onChange={(e) => setDefaultTimingNote(e.target.value)}
                placeholder="e.g. 2 hrs Daily Learning"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
            </div>
          </div>

          {/* Syllabus Subject Multi-Select */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-slate-700">
                Select Subjects to Include ({pickedSubjectIds.length === 0 ? "All " + syllabusSubjects.length + " Subjects" : `${pickedSubjectIds.length} Selected`})
              </label>
              {pickedSubjectIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPickedSubjectIds([])}
                  className="text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
                >
                  Clear Selection
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto border border-slate-200 rounded-xl p-3">
              {syllabusSubjects.map((s) => {
                const checked = pickedSubjectIds.includes(s.id);
                return (
                  <label
                    key={s.id}
                    className={`flex items-start gap-2 p-2 rounded-lg border text-xs cursor-pointer ${
                      checked ? "bg-violet-50 border-[#6D28D9]" : "bg-white border-slate-200"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setPickedSubjectIds((prev) =>
                          e.target.checked ? [...prev, s.id] : prev.filter((id) => id !== s.id)
                        )
                      }
                      className="mt-0.5 accent-[#6D28D9]"
                    />
                    <span>
                      <strong className="text-slate-900">{s.title}</strong>
                      <span className="block text-[11px] text-slate-500">{s.chapters.length} modules</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Editable Day-Wise Rows */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">
                Day-Wise Learning &amp; Timing Plan ({syllabusDays.length} Days)
              </span>
              <button
                type="button"
                onClick={addBlankSyllabusDay}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Day Row</span>
              </button>
            </div>

            {syllabusDays.length === 0 ? (
              <div className="p-5 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                Click <strong>Auto-Build (1 Chapter / Day)</strong>, <strong>Auto-Build (1 Subject / Day)</strong>, or <strong>Add Day Row</strong> to populate your schedule.
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {syllabusDays.map((row, idx) => {
                  const rowSubj = syllabusSubjects.find((s) => s.id === row.syllabus_subject_id);
                  return (
                    <div
                      key={`${row.day_number}-${idx}`}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-2 items-center"
                    >
                      <div className="lg:col-span-1">
                        <label className="block text-[10px] font-bold text-slate-500">Day</label>
                        <input
                          type="number"
                          min={1}
                          value={row.day_number}
                          onChange={(e) => {
                            const val = Math.max(1, Number(e.target.value) || 1);
                            setSyllabusDays((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, day_number: val } : r))
                            );
                          }}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                        />
                      </div>

                      <div className="lg:col-span-3">
                        <label className="block text-[10px] font-bold text-slate-500">Subject</label>
                        <select
                          value={row.syllabus_subject_id}
                          onChange={(e) => {
                            const nextSubjId = e.target.value;
                            const sObj = syllabusSubjects.find((s) => s.id === nextSubjId);
                            setSyllabusDays((prev) =>
                              prev.map((r, i) =>
                                i === idx
                                  ? {
                                      ...r,
                                      syllabus_subject_id: nextSubjId,
                                      syllabus_chapter_ids: sObj?.chapters[0] ? [sObj.chapters[0].id] : [],
                                      title: sObj ? sObj.title : r.title,
                                    }
                                  : r
                              )
                            );
                          }}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                        >
                          <option value="">Select Subject</option>
                          {syllabusSubjects.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-3">
                        <label className="block text-[10px] font-bold text-slate-500">Chapter / Module</label>
                        <select
                          value={row.syllabus_chapter_ids[0] || ""}
                          onChange={(e) => {
                            const cid = e.target.value;
                            const chObj = rowSubj?.chapters.find((c) => c.id === cid);
                            setSyllabusDays((prev) =>
                              prev.map((r, i) =>
                                i === idx
                                  ? {
                                      ...r,
                                      syllabus_chapter_ids: cid ? [cid] : [],
                                      title: chObj ? `${rowSubj?.title.split(":")[0]}: ${chObj.title}` : r.title,
                                    }
                                  : r
                              )
                            );
                          }}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                        >
                          <option value="">All Chapters in Subject</option>
                          {(rowSubj?.chapters || []).map((ch) => (
                            <option key={ch.id} value={ch.id}>
                              {ch.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-2 grid grid-cols-2 gap-1.5">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500">Start</label>
                          <input
                            type="time"
                            value={row.start_time}
                            onChange={(e) =>
                              setSyllabusDays((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, start_time: e.target.value } : r))
                              )
                            }
                            className="w-full px-1.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500">End</label>
                          <input
                            type="time"
                            value={row.end_time}
                            onChange={(e) =>
                              setSyllabusDays((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, end_time: e.target.value } : r))
                              )
                            }
                            className="w-full px-1.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                        </div>
                      </div>

                      <div className="lg:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-500">Mins</label>
                        <input
                          type="number"
                          min={15}
                          step={15}
                          value={row.learning_duration_minutes}
                          onChange={(e) =>
                            setSyllabusDays((prev) =>
                              prev.map((r, i) =>
                                i === idx
                                  ? { ...r, learning_duration_minutes: Math.max(15, Number(e.target.value) || 60) }
                                  : r
                              )
                            )
                          }
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                      </div>

                      <div className="lg:col-span-1 flex justify-end pt-3">
                        <button
                          type="button"
                          onClick={() => setSyllabusDays((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 cursor-pointer"
                          title="Remove day row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1 text-xs font-semibold text-slate-700">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={unlockScheduledChapters}
                onChange={(e) => setUnlockScheduledChapters(e.target.checked)}
                className="accent-[#6D28D9]"
              />
              <span>Unlock scheduled chapters so students can study immediately</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={replaceExistingSchedule}
                onChange={(e) => setReplaceExistingSchedule(e.target.checked)}
                className="accent-[#6D28D9]"
              />
              <span>Replace existing daily schedule for selected interns</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting || syllabusDays.length === 0}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold cursor-pointer shadow-sm disabled:opacity-50"
          >
            <Rocket className="w-4 h-4" />
            <span>{submitting ? "Scheduling..." : "Assign Syllabus & Timing Plan"}</span>
          </button>
        </form>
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
