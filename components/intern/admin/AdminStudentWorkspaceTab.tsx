"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Code2,
  Copy,
  FolderKanban,
  Layers,
  Loader2,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type {
  CodingProblemItem,
  DailyScheduleDayItem,
  DailyWorkSubmissionItem,
  InternProjectAdmin,
  InternUser,
  LearningModuleItem,
  LinkedInActivitySubmissionItem,
  StudentPerformanceStats,
  StudentProblemProgressItem,
  StudentStackAssignmentItem,
  TechnologyStackItem,
} from "@/types/internship";

interface PracticeModuleRef {
  id: string;
  title: string;
  chapters: Array<{ id: string; title: string }>;
}

interface WorkspacePayload {
  student: InternUser;
  stack_assignment: StudentStackAssignmentItem | null;
  performance: StudentPerformanceStats;
  learning_assignments: Array<{
    assignment_id: string;
    day_number: number | null;
    due_date: string | null;
    module: LearningModuleItem;
    progress: { learning_completed: boolean; practice_completed: boolean; is_opened: boolean } | null;
  }>;
  project_assignments: Array<{
    assignment_id: string;
    project_id: string;
    project_name: string;
    difficulty_level?: string;
    status: string;
    completed_days: number;
    total_days: number;
    progress_percentage: number;
    github_repo_url?: string;
  }>;
  problem_assignments: StudentProblemProgressItem[];
  schedule_days: DailyScheduleDayItem[];
  daily_submissions: DailyWorkSubmissionItem[];
  linkedin_submissions: LinkedInActivitySubmissionItem[];
}

interface AdminStudentWorkspaceTabProps {
  initialStudentId?: string | null;
  initialSubTab?: "setup" | "planner" | "submissions";
  onChanged: () => void;
}

export function AdminStudentWorkspaceTab({
  initialStudentId,
  initialSubTab = "setup",
  onChanged,
}: AdminStudentWorkspaceTabProps) {
  const [students, setStudents] = useState<InternUser[]>([]);
  const [stacks, setStacks] = useState<TechnologyStackItem[]>([]);
  const [allModules, setAllModules] = useState<LearningModuleItem[]>([]);
  const [allProblems, setAllProblems] = useState<CodingProblemItem[]>([]);
  const [allProjects, setAllProjects] = useState<InternProjectAdmin[]>([]);
  const [practiceIndex, setPracticeIndex] = useState<PracticeModuleRef[]>([]);

  const [selectedStudentId, setSelectedStudentId] = useState<string>(initialStudentId || "");
  const [workspace, setWorkspace] = useState<WorkspacePayload | null>(null);
  const [subTab, setSubTab] = useState<"setup" | "planner" | "submissions">(initialSubTab);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Stack form state
  const [stackId, setStackId] = useState("");
  const [skillLevel, setSkillLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [startDate, setStartDate] = useState("");
  const [durationDays, setDurationDays] = useState("30");

  // Quick assignments
  const [assignModId, setAssignModId] = useState("");
  const [assignProjId, setAssignProjId] = useState("");
  const [assignProbIds, setAssignProbIds] = useState<string[]>([]);
  const [assignProbDay, setAssignProbDay] = useState("1");

  // Day-wise planner editor state
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [dayDate, setDayDate] = useState("");
  const [dayTitle, setDayTitle] = useState("");
  const [dayStartTime, setDayStartTime] = useState("10:00");
  const [dayEndTime, setDayEndTime] = useState("12:00");
  const [dayDurationMins, setDayDurationMins] = useState("120");
  const [dayTimingNote, setDayTimingNote] = useState("");
  const [daySyllabusSubjectId, setDaySyllabusSubjectId] = useState("");
  const [daySyllabusChapterIds, setDaySyllabusChapterIds] = useState<string[]>([]);
  const [dayLearningIds, setDayLearningIds] = useState<string[]>([]);
  const [dayPracticeChapId, setDayPracticeChapId] = useState("");
  const [dayProblemIds, setDayProblemIds] = useState<string[]>([]);
  const [dayProjAssignmentId, setDayProjAssignmentId] = useState("");
  const [dayProjTaskId, setDayProjTaskId] = useState("");
  const [dayCustomTitle, setDayCustomTitle] = useState("");
  const [dayCustomInst, setDayCustomInst] = useState("");
  const [dayLinkedinReq, setDayLinkedinReq] = useState(false);
  const [dayScreenshotReq, setDayScreenshotReq] = useState(true);
  const [dayRequiresApproval, setDayRequiresApproval] = useState(true);

  // Copy schedule modal
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [copyTargetIds, setCopyTargetIds] = useState<string[]>([]);

  useEffect(() => {
    if (initialStudentId) setSelectedStudentId(initialStudentId);
  }, [initialStudentId]);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const loadCatalogs = useCallback(async () => {
    try {
      const [sRes, stRes, lmRes, cpRes, prRes, pmRes] = await Promise.all([
        internApiFetch<{ students: InternUser[] }>("/admin/students"),
        internApiFetch<{ stacks: TechnologyStackItem[] }>("/admin/stacks"),
        internApiFetch<{ modules: LearningModuleItem[] }>("/admin/learning-modules"),
        internApiFetch<{ problems: CodingProblemItem[] }>("/admin/coding-problems"),
        internApiFetch<{ projects: InternProjectAdmin[] }>("/admin/projects"),
        internApiFetch<{ practice_modules: PracticeModuleRef[] }>("/admin/practice-modules-index"),
      ]);
      const studs = sRes.students || [];
      setStudents(studs);
      setStacks(stRes.stacks || []);
      setAllModules(lmRes.modules || []);
      setAllProblems(cpRes.problems || []);
      setAllProjects(prRes.projects || []);
      setPracticeIndex(pmRes.practice_modules || []);
      setSelectedStudentId((prev) => {
        if (prev && studs.some((x) => x.id === prev)) return prev;
        return studs[0]?.id || "";
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load admin catalogs.");
    }
  }, []);

  const loadWorkspace = useCallback(async (sid: string) => {
    if (!sid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await internApiFetch<WorkspacePayload>(`/admin/students/${sid}/workspace`);
      setWorkspace(res);
      setStackId(res.stack_assignment?.stack || "");
      setSkillLevel(res.stack_assignment?.skill_level || "beginner");
      setStartDate(res.stack_assignment?.start_date || new Date().toISOString().slice(0, 10));
      setDurationDays(String(res.stack_assignment?.duration_days || 30));
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load student workspace.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalogs();
  }, [loadCatalogs]);

  useEffect(() => {
    if (selectedStudentId) {
      loadWorkspace(selectedStudentId);
    } else {
      setLoading(false);
    }
  }, [selectedStudentId, loadWorkspace]);

  // Populate day planner fields whenever selectedDayNum or workspace changes
  useEffect(() => {
    if (!workspace) return;
    const found = workspace.schedule_days.find((d) => d.day_number === selectedDayNum);
    if (found) {
      setDayDate(found.scheduled_date || "");
      setDayTitle(found.title || `Day ${String(selectedDayNum).padStart(2, "0")}`);
      setDayStartTime(found.start_time || "10:00");
      setDayEndTime(found.end_time || "12:00");
      setDayDurationMins(String(found.learning_duration_minutes || 120));
      setDayTimingNote(found.timing_note || "");
      setDaySyllabusSubjectId(found.syllabus_subject?.id || "");
      setDaySyllabusChapterIds((found.syllabus_chapters || []).map((c) => c.id));
      setDayLearningIds((found.learning_modules || []).map((m) => m.id));
      setDayPracticeChapId(found.linked_practice_chapter?.id || "");
      setDayProblemIds((found.coding_problems || []).map((p) => p.problem_id));
      setDayProjAssignmentId(found.project?.assignment_id || "");
      setDayProjTaskId(found.project?.task?.task_id || "");
      setDayCustomTitle(found.custom_task_title || "");
      setDayCustomInst(found.custom_task_instructions || "");
      setDayLinkedinReq(found.linkedin_required);
      setDayScreenshotReq(found.screenshot_required);
      setDayRequiresApproval(found.requires_approval);
    } else {
      setDayDate("");
      setDayTitle(`Day ${String(selectedDayNum).padStart(2, "0")}`);
      setDayStartTime("10:00");
      setDayEndTime("12:00");
      setDayDurationMins("120");
      setDayTimingNote("");
      setDaySyllabusSubjectId("");
      setDaySyllabusChapterIds([]);
      setDayLearningIds([]);
      setDayPracticeChapId("");
      setDayProblemIds([]);
      setDayProjAssignmentId("");
      setDayProjTaskId("");
      setDayCustomTitle("");
      setDayCustomInst("");
      setDayLinkedinReq(false);
      setDayScreenshotReq(true);
      setDayRequiresApproval(true);
    }
  }, [selectedDayNum, workspace]);

  const handleSaveStack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    setBusyKey("save-stack");
    try {
      await internApiFetch(`/admin/students/${selectedStudentId}/stack`, {
        method: "PATCH",
        body: JSON.stringify({
          stack: stackId || null,
          skill_level: skillLevel,
          start_date: startDate || null,
          duration_days: Math.max(1, Number(durationDays) || 30),
          scaffold_days: true,
        }),
      });
      setSuccessMsg("Technology stack & internship calendar updated.");
      await loadWorkspace(selectedStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save stack configuration.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleQuickAssignModule = async () => {
    if (!selectedStudentId || !assignModId) return;
    setBusyKey("assign-mod");
    try {
      await internApiFetch(`/admin/students/${selectedStudentId}/assign-learning`, {
        method: "POST",
        body: JSON.stringify({ learning_module_ids: [assignModId] }),
      });
      setAssignModId("");
      setSuccessMsg("Learning module assigned.");
      await loadWorkspace(selectedStudentId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to assign module.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleQuickAssignProject = async () => {
    if (!selectedStudentId || !assignProjId) return;
    setBusyKey("assign-proj");
    try {
      await internApiFetch(`/admin/projects/${assignProjId}/assign`, {
        method: "POST",
        body: JSON.stringify({ intern_ids: [selectedStudentId], mode: "add" }),
      });
      setAssignProjId("");
      setSuccessMsg("Project assigned from Repository (Day 01 unlocked).");
      await loadWorkspace(selectedStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to assign project.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleQuickAssignProblems = async () => {
    if (!selectedStudentId || assignProbIds.length === 0) return;
    setBusyKey("assign-probs");
    try {
      await internApiFetch("/admin/coding-problems/assign", {
        method: "POST",
        body: JSON.stringify({
          intern_ids: [selectedStudentId],
          problem_ids: assignProbIds,
          day_number: Number(assignProbDay) || 1,
        }),
      });
      setAssignProbIds([]);
      setSuccessMsg("Coding problems assigned.");
      await loadWorkspace(selectedStudentId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to assign coding problems.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleSaveScheduleDay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    setBusyKey("save-day");
    try {
      await internApiFetch(`/admin/students/${selectedStudentId}/schedule/${selectedDayNum}`, {
        method: "PUT",
        body: JSON.stringify({
          scheduled_date: dayDate || null,
          title: dayTitle.trim() || `Day ${String(selectedDayNum).padStart(2, "0")}`,
          start_time: dayStartTime.trim(),
          end_time: dayEndTime.trim(),
          learning_duration_minutes: Math.max(15, Number(dayDurationMins) || 120),
          timing_note: dayTimingNote.trim(),
          syllabus_subject_id: daySyllabusSubjectId || null,
          syllabus_chapter_ids: daySyllabusChapterIds,
          learning_module_ids: dayLearningIds,
          linked_practice_chapter_id: dayPracticeChapId || null,
          coding_problem_ids: dayProblemIds,
          project_assignment_id: dayProjAssignmentId || null,
          project_task_id: dayProjTaskId || null,
          custom_task_title: dayCustomTitle.trim(),
          custom_task_instructions: dayCustomInst.trim(),
          linkedin_required: dayLinkedinReq,
          screenshot_required: dayScreenshotReq,
          requires_approval: dayRequiresApproval,
          is_active: true,
        }),
      });
      setSuccessMsg(`Saved schedule for Day ${String(selectedDayNum).padStart(2, "0")}.`);
      await loadWorkspace(selectedStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save day schedule.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleCopySchedule = async () => {
    if (!selectedStudentId || copyTargetIds.length === 0) return;
    setBusyKey("copy-sched");
    try {
      const res = await internApiFetch<{ detail: string }>(
        `/admin/students/${selectedStudentId}/schedule/copy`,
        {
          method: "POST",
          body: JSON.stringify({ target_intern_ids: copyTargetIds }),
        }
      );
      setShowCopyModal(false);
      setCopyTargetIds([]);
      setSuccessMsg(res.detail);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to copy schedule.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleVerifyProblem = async (progressId: string, verified: boolean) => {
    setBusyKey(`verify-${progressId}`);
    try {
      await internApiFetch(`/admin/coding-problems/progress/${progressId}/verify`, {
        method: "POST",
        body: JSON.stringify({ is_admin_verified: verified }),
      });
      await loadWorkspace(selectedStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Verification update failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveLearningModule = async (moduleId: string, title: string) => {
    if (!selectedStudentId) return;
    setBusyKey(`remove-learn-${moduleId}`);
    setErrorMsg(null);
    try {
      await internApiFetch(`/admin/students/${selectedStudentId}/assign-learning`, {
        method: "POST",
        body: JSON.stringify({ remove_module_id: moduleId }),
      });
      setSuccessMsg(`Removed learning module "${title}".`);
      await loadWorkspace(selectedStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to remove learning module.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleUpdateStudentProjectStatus = async (
    assignmentId: string,
    statusValue: "active" | "paused" | "completed"
  ) => {
    if (!selectedStudentId) return;
    setBusyKey(`proj-status-${assignmentId}`);
    setErrorMsg(null);
    try {
      await internApiFetch(`/admin/projects/assignments/${assignmentId}/progress`, {
        method: "PATCH",
        body: JSON.stringify({ status: statusValue }),
      });
      setSuccessMsg(`Project status updated to ${statusValue}.`);
      await loadWorkspace(selectedStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update project status.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveStudentProject = async (assignmentId: string, projectName: string) => {
    if (!selectedStudentId) return;
    if (!window.confirm(`Unassign "${projectName}" from this student?`)) return;
    setBusyKey(`proj-delete-${assignmentId}`);
    setErrorMsg(null);
    try {
      await internApiFetch(`/admin/projects/assignments/${assignmentId}/progress`, {
        method: "DELETE",
      });
      setSuccessMsg(`Removed project "${projectName}".`);
      await loadWorkspace(selectedStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to remove project.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleUpdateProblemDay = async (progressId: string, currentDay: number | null) => {
    if (!selectedStudentId) return;
    const raw = window.prompt(
      "Enter new Internship Day # for this problem (leave blank to clear):",
      currentDay ? String(currentDay) : ""
    );
    if (raw === null) return;
    const trimmed = raw.trim();
    const dayNumber = trimmed === "" ? null : Math.max(1, Number(trimmed) || 1);
    setBusyKey(`prob-edit-${progressId}`);
    setErrorMsg(null);
    try {
      await internApiFetch(`/admin/coding-problems/progress/${progressId}`, {
        method: "PATCH",
        body: JSON.stringify({ day_number: dayNumber }),
      });
      setSuccessMsg(dayNumber ? `Moved problem to Day ${dayNumber}.` : "Cleared problem day number.");
      await loadWorkspace(selectedStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update coding problem.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveCodingProblem = async (progressId: string, title: string) => {
    if (!selectedStudentId) return;
    if (!window.confirm(`Unassign coding problem "${title}"?`)) return;
    setBusyKey(`prob-delete-${progressId}`);
    setErrorMsg(null);
    try {
      await internApiFetch(`/admin/coding-problems/progress/${progressId}`, {
        method: "DELETE",
      });
      setSuccessMsg(`Removed coding problem "${title}".`);
      await loadWorkspace(selectedStudentId);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to remove coding problem.");
    } finally {
      setBusyKey(null);
    }
  };

  const selectedProjMeta = allProjects.find((p) => {
    const asn = workspace?.project_assignments.find((a) => a.assignment_id === dayProjAssignmentId);
    return asn && p.id === asn.project_id;
  });

  const totalPlannerDays = Math.max(
    workspace?.performance.duration_days || 15,
    workspace?.schedule_days.length || 0,
    15
  );

  return (
    <div className="space-y-5">
      {/* Top Student Picker & Sub-view switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-[240px]">
          <UserCheck className="w-4 h-4 text-[#6D28D9] shrink-0" />
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="w-full max-w-sm px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
          >
            {students.length === 0 && <option value="">No interns available</option>}
            {students.map((st) => (
              <option key={st.id} value={st.id}>
                {st.full_name} (@{st.username}) · {st.track}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "setup", label: "Profile & Assignments" },
            { id: "planner", label: "Day-Wise Planner" },
            { id: "submissions", label: "Coding & Submissions" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as "setup" | "planner" | "submissions")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                subTab === tab.id ? "bg-[#6D28D9] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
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

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
        </div>
      ) : !workspace ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          Select or create an intern account to manage their workspace.
        </div>
      ) : (
        <div className="space-y-5">
          {/* Student 360 KPI Header */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {workspace.student.full_name}{" "}
                  <span className="text-xs font-normal text-slate-500">@{workspace.student.username}</span>
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {workspace.student.email} · {workspace.student.batch} · Stack:{" "}
                  <strong>{workspace.stack_assignment?.stack_name || workspace.student.track}</strong> (
                  {workspace.stack_assignment?.skill_level || "beginner"})
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="px-3 py-1 rounded-lg bg-[#12131A] text-white font-semibold">
                  Day {workspace.performance.current_day} of {workspace.performance.duration_days}
                </span>
                <span className="px-3 py-1 rounded-lg bg-violet-50 border border-violet-200 text-[#6D28D9] font-bold">
                  {workspace.performance.overall_progress_percentage}% Progress
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                  {workspace.student.total_points} pts
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="text-slate-500 font-semibold">Learning Modules</div>
                <div className="text-base font-bold text-slate-900 mt-1">
                  {workspace.performance.learning.completed}/{workspace.performance.learning.assigned}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="text-slate-500 font-semibold">Coding Solved / Verified</div>
                <div className="text-base font-bold text-slate-900 mt-1">
                  {workspace.performance.coding.self_solved} / {workspace.performance.coding.admin_verified} verified
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="text-slate-500 font-semibold">Project Milestones</div>
                <div className="text-base font-bold text-slate-900 mt-1">
                  {workspace.performance.projects.completed_milestones}/{workspace.performance.projects.total_milestones}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="text-slate-500 font-semibold">LinkedIn Approved</div>
                <div className="text-base font-bold text-slate-900 mt-1">
                  {workspace.performance.linkedin.approved}/{workspace.performance.linkedin.submitted}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs col-span-2 md:col-span-1">
                <div className="text-slate-500 font-semibold">Daily Work Logs</div>
                <div className="text-base font-bold text-slate-900 mt-1">
                  {workspace.performance.daily_submissions.approved} ok ·{" "}
                  <span className="text-rose-600">{workspace.performance.daily_submissions.missing} missing</span>
                </div>
              </div>
            </div>
          </div>

          {/* SUBTAB 1: PROFILE, STACK & ASSIGNMENTS */}
          {subTab === "setup" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Stack & Calendar Configuration */}
              <form onSubmit={handleSaveStack} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Layers className="w-4 h-4 text-[#6D28D9]" />
                  <span>Technology Stack & Schedule Settings</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Technology Stack</label>
                    <select
                      value={stackId}
                      onChange={(e) => setStackId(e.target.value)}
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
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Skill Level</label>
                    <select
                      value={skillLevel}
                      onChange={(e) => setSkillLevel(e.target.value as "beginner" | "intermediate" | "advanced")}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Days)</label>
                    <select
                      value={["15", "20", "30", "45", "60"].includes(durationDays) ? durationDays : "custom"}
                      onChange={(e) => {
                        if (e.target.value !== "custom") setDurationDays(e.target.value);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    >
                      <option value="15">15 Days</option>
                      <option value="20">20 Days</option>
                      <option value="30">30 Days</option>
                      <option value="45">45 Days</option>
                      <option value="60">60 Days</option>
                      <option value="custom">Custom ({durationDays})</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busyKey === "save-stack"}
                  className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                >
                  {busyKey === "save-stack" ? "Saving..." : "Save Stack & Auto-Scaffold Calendar"}
                </button>
              </form>

              {/* Quick Assign Learning / Project / Problems */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="text-sm font-bold text-slate-900">Quick Assign Modules, Projects & Problems</div>

                {/* Learning Module */}
                <div className="flex gap-2">
                  <select
                    value={assignModId}
                    onChange={(e) => setAssignModId(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option value="">Assign Learning Module...</option>
                    {allModules.map((m) => (
                      <option key={m.id} value={m.id}>
                        [{m.stack_name}] {m.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleQuickAssignModule}
                    disabled={!assignModId || busyKey === "assign-mod"}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    Assign
                  </button>
                </div>

                {/* Project from Repository */}
                <div className="flex gap-2">
                  <select
                    value={assignProjId}
                    onChange={(e) => setAssignProjId(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option value="">Assign Project from Repository...</option>
                    {allProjects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.difficulty_level || "beginner"} · {p.duration_days}d)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleQuickAssignProject}
                    disabled={!assignProjId || busyKey === "assign-proj"}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    Assign
                  </button>
                </div>

                {/* Coding Problems */}
                <div className="space-y-2 pt-1 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Assign Coding Problems for Day</span>
                    <input
                      type="number"
                      min={1}
                      value={assignProbDay}
                      onChange={(e) => setAssignProbDay(e.target.value)}
                      className="w-16 px-2 py-1 rounded border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="max-h-28 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1">
                    {allProblems.map((p) => (
                      <label key={p.id} className="flex items-center gap-2 text-xs px-1.5 py-0.5 cursor-pointer">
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
                        <span className="text-[10px] text-slate-400">({p.difficulty_level})</span>
                      </label>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickAssignProblems}
                    disabled={assignProbIds.length === 0 || busyKey === "assign-probs"}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Assign Selected Problems ({assignProbIds.length})</span>
                  </button>
                </div>
              </div>

              {/* Assigned Learning & Projects Summary Lists */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <BookOpen className="w-4 h-4 text-[#6D28D9]" />
                  <span>Assigned Learning Modules ({workspace.learning_assignments.length})</span>
                </div>
                {workspace.learning_assignments.map((la) => (
                  <div key={la.assignment_id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-900">{la.module.title}</span>
                      <span className="text-slate-500 ml-2">({la.module.stack_name})</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2 py-0.5 rounded font-semibold ${la.progress?.learning_completed ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                        {la.progress?.learning_completed ? "Completed" : "Assigned"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveLearningModule(la.module.id, la.module.title)}
                        disabled={busyKey === `remove-learn-${la.module.id}`}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                        title="Remove learning module"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <FolderKanban className="w-4 h-4 text-[#EA580C]" />
                  <span>Assigned Projects ({workspace.project_assignments.length})</span>
                </div>
                {workspace.project_assignments.map((pa) => (
                  <div key={pa.assignment_id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900">{pa.project_name}</div>
                      <div className="text-[11px] text-slate-500">
                        {pa.completed_days}/{pa.total_days} milestones ({pa.progress_percentage}%)
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={pa.status}
                        onChange={(e) =>
                          handleUpdateStudentProjectStatus(
                            pa.assignment_id,
                            e.target.value as "active" | "paused" | "completed"
                          )
                        }
                        disabled={busyKey === `proj-status-${pa.assignment_id}`}
                        aria-label={`Project status for ${pa.project_name}`}
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-slate-800 text-[11px] font-semibold cursor-pointer"
                      >
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                        <option value="completed">Completed</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemoveStudentProject(pa.assignment_id, pa.project_name)}
                        disabled={busyKey === `proj-delete-${pa.assignment_id}`}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                        title="Unassign project"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUBTAB 2: DAY-WISE INTERNSHIP PLANNER */}
          {subTab === "planner" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Day Selector Rail */}
              <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Internship Days</h3>
                  <button
                    type="button"
                    onClick={() => setShowCopyModal(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy Schedule</span>
                  </button>
                </div>

                <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
                  {Array.from({ length: totalPlannerDays }, (_, idx) => idx + 1).map((dayNum) => {
                    const existing = workspace.schedule_days.find((d) => d.day_number === dayNum);
                    const active = selectedDayNum === dayNum;
                    return (
                      <button
                        key={dayNum}
                        type="button"
                        onClick={() => setSelectedDayNum(dayNum)}
                        className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                          active
                            ? "bg-[#6D28D9] border-[#6D28D9] text-white"
                            : "bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-900"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-intern-mono font-bold">Day {String(dayNum).padStart(2, "0")}</span>
                          {existing?.scheduled_date && (
                            <span className={`text-[10px] ${active ? "text-violet-100" : "text-slate-500"}`}>
                              {existing.scheduled_date}
                            </span>
                          )}
                        </div>
                        <div className={`text-[11px] truncate mt-0.5 ${active ? "text-white" : "text-slate-600"}`}>
                          {existing?.title || "Configure day plan"}
                        </div>
                        {existing && (existing.start_time || existing.learning_duration_minutes) && (
                          <div className={`text-[10px] truncate mt-0.5 ${active ? "text-violet-200" : "text-slate-500"}`}>
                            {existing.start_time && existing.end_time
                              ? `${existing.start_time}–${existing.end_time}`
                              : `${existing.learning_duration_minutes}m`}
                            {existing.syllabus_subject ? ` · ${existing.syllabus_subject.title.split(":")[0]}` : ""}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Day Editor Form */}
              <form
                onSubmit={handleSaveScheduleDay}
                className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#6D28D9]" />
                    <h3 className="text-base font-bold text-slate-900">
                      Configure Day {String(selectedDayNum).padStart(2, "0")} Schedule
                    </h3>
                  </div>
                  <button
                    type="submit"
                    disabled={busyKey === "save-day"}
                    className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                  >
                    {busyKey === "save-day" ? "Saving..." : "Save Day Plan"}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Day Theme / Title</label>
                    <input
                      type="text"
                      value={dayTitle}
                      onChange={(e) => setDayTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Calendar Date</label>
                    <input
                      type="date"
                      value={dayDate}
                      onChange={(e) => setDayDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
                    <input
                      type="time"
                      value={dayStartTime}
                      onChange={(e) => setDayStartTime(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
                    <input
                      type="time"
                      value={dayEndTime}
                      onChange={(e) => setDayEndTime(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (mins)</label>
                    <input
                      type="number"
                      min={15}
                      step={15}
                      value={dayDurationMins}
                      onChange={(e) => setDayDurationMins(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Timing Note</label>
                    <input
                      type="text"
                      value={dayTimingNote}
                      onChange={(e) => setDayTimingNote(e.target.value)}
                      placeholder="e.g. Live + Practice"
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Syllabus Subject</label>
                    <select
                      value={daySyllabusSubjectId}
                      onChange={(e) => {
                        setDaySyllabusSubjectId(e.target.value);
                        setDaySyllabusChapterIds([]);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white mb-2"
                    >
                      <option value="">Select Syllabus Subject (01–15)</option>
                      {practiceIndex.map((pm) => (
                        <option key={pm.id} value={pm.id}>
                          {pm.title}
                        </option>
                      ))}
                    </select>

                    <label className="block text-xs font-semibold text-slate-700 mb-1">Syllabus Chapters</label>
                    <div className="max-h-28 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1">
                      {(practiceIndex.find((p) => p.id === daySyllabusSubjectId)?.chapters || []).map((ch) => (
                        <label key={ch.id} className="flex items-center gap-2 text-xs px-1 py-0.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={daySyllabusChapterIds.includes(ch.id)}
                            onChange={(e) =>
                              setDaySyllabusChapterIds((prev) =>
                                e.target.checked ? [...prev, ch.id] : prev.filter((id) => id !== ch.id)
                              )
                            }
                          />
                          <span>{ch.title}</span>
                        </label>
                      ))}
                      {!daySyllabusSubjectId && (
                        <p className="text-[11px] text-slate-400 px-1">Pick a subject above to check chapters.</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Daily Coding Problems</label>
                    <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1">
                      {allProblems.map((p) => (
                        <label key={p.id} className="flex items-center gap-2 text-xs px-1 py-0.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={dayProblemIds.includes(p.id)}
                            onChange={(e) =>
                              setDayProblemIds((prev) =>
                                e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id)
                              )
                            }
                          />
                          <span>{p.title}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Linked Practice Chapter</label>
                    <select
                      value={dayPracticeChapId}
                      onChange={(e) => setDayPracticeChapId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    >
                      <option value="">Optional Practice Chapter</option>
                      {practiceIndex.flatMap((pm) =>
                        pm.chapters.map((ch) => (
                          <option key={ch.id} value={ch.id}>
                            {pm.title} › {ch.title}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Project Assignment</label>
                    <select
                      value={dayProjAssignmentId}
                      onChange={(e) => {
                        setDayProjAssignmentId(e.target.value);
                        setDayProjTaskId("");
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                    >
                      <option value="">No Project Milestone</option>
                      {workspace.project_assignments.map((pa) => (
                        <option key={pa.assignment_id} value={pa.assignment_id}>
                          {pa.project_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Project Day Milestone</label>
                    <select
                      value={dayProjTaskId}
                      onChange={(e) => setDayProjTaskId(e.target.value)}
                      disabled={!selectedProjMeta}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white disabled:opacity-50"
                    >
                      <option value="">General Project Work</option>
                      {(selectedProjMeta?.daily_tasks || []).map((t) => (
                        <option key={t.id} value={t.id}>
                          Day {String(t.day_number).padStart(2, "0")}: {t.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dayLinkedinReq}
                      onChange={(e) => setDayLinkedinReq(e.target.checked)}
                    />
                    <span>LinkedIn Activity Mandatory</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dayScreenshotReq}
                      onChange={(e) => setDayScreenshotReq(e.target.checked)}
                    />
                    <span>Daily Screenshot Mandatory</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dayRequiresApproval}
                      onChange={(e) => setDayRequiresApproval(e.target.checked)}
                    />
                    <span>Requires Admin Approval</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={dayCustomTitle}
                    onChange={(e) => setDayCustomTitle(e.target.value)}
                    placeholder="Optional Extra Custom Task Title"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    value={dayCustomInst}
                    onChange={(e) => setDayCustomInst(e.target.value)}
                    placeholder="Custom Task Instructions"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </form>
            </div>
          )}

          {/* SUBTAB 3: CODING PROBLEM VERIFICATION & HISTORY */}
          {subTab === "submissions" && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Code2 className="w-4 h-4 text-[#6D28D9]" />
                  <span>Assigned Coding Problems Verification ({workspace.problem_assignments.length})</span>
                </div>
                {workspace.problem_assignments.length === 0 ? (
                  <p className="text-xs text-slate-500">No coding problems assigned to this student yet.</p>
                ) : (
                  <div className="space-y-2">
                    {workspace.problem_assignments.map((pp) => (
                      <div key={pp.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-bold text-slate-900">
                            {pp.day_number ? `Day ${String(pp.day_number).padStart(2, "0")} · ` : ""}
                            {pp.problem_detail.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Student status:{" "}
                            <strong className={pp.is_self_solved ? "text-emerald-700" : "text-slate-600"}>
                              {pp.is_self_solved ? "Marked Solved" : "Pending"}
                            </strong>
                            {pp.solution_url && ` · URL: ${pp.solution_url}`}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleVerifyProblem(pp.id, !pp.is_admin_verified)}
                            disabled={busyKey === `verify-${pp.id}`}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                              pp.is_admin_verified
                                ? "bg-emerald-600 text-white"
                                : "bg-white border border-slate-300 text-slate-800 hover:bg-emerald-50"
                            }`}
                          >
                            {pp.is_admin_verified ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Admin Verified</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>Verify Solved</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateProblemDay(pp.id, pp.day_number)}
                            disabled={busyKey === `prob-edit-${pp.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <span>Edit Day</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveCodingProblem(pp.id, pp.problem_detail.title)}
                            disabled={busyKey === `prob-delete-${pp.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* COPY SCHEDULE MODAL */}
      {showCopyModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Copy Day-Wise Schedule to Interns</h3>
              <button type="button" onClick={() => setShowCopyModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-xl p-2 space-y-1">
              {students
                .filter((s) => s.id !== selectedStudentId)
                .map((st) => (
                  <label key={st.id} className="flex items-center gap-2 px-2 py-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={copyTargetIds.includes(st.id)}
                      onChange={(e) =>
                        setCopyTargetIds((prev) =>
                          e.target.checked ? [...prev, st.id] : prev.filter((id) => id !== st.id)
                        )
                      }
                    />
                    <span className="font-medium text-slate-900">{st.full_name}</span>
                    <span className="text-slate-500">@{st.username}</span>
                  </label>
                ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCopyModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCopySchedule}
                disabled={busyKey === "copy-sched"}
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                {busyKey === "copy-sched" ? "Copying..." : "Copy Schedule"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
