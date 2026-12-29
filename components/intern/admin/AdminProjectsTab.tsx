"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  FolderKanban,
  Layers,
  Loader2,
  Lock,
  PauseCircle,
  PlayCircle,
  Plus,
  RotateCcw,
  Trash2,
  Unlock,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type {
  AdminAssignmentTimelineRow,
  InternProjectAdmin,
  InternUser,
  ProjectAssignmentSummary,
  ProjectDailyTaskAdmin,
  ProjectTaskStatus,
  ProjectTaskSubmissionItem,
} from "@/types/internship";

interface AdminProjectsTabProps {
  initialSubView?: SubView;
  onChanged: () => void;
}

type SubView = "projects" | "reviews" | "progress";

const STATUS_BADGE_MAP: Record<ProjectTaskStatus, { label: string; cls: string }> = {
  locked: { label: "Locked", cls: "bg-stone-100 text-stone-600 border-stone-200" },
  unlocked: { label: "Unlocked", cls: "bg-violet-50 text-[#6D28D9] border-violet-200" },
  in_progress: { label: "In Progress", cls: "bg-blue-50 text-blue-700 border-blue-200" },
  submitted: { label: "Submitted", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  under_review: { label: "Under Review", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  changes_requested: { label: "Changes Requested", cls: "bg-orange-50 text-orange-800 border-orange-200" },
  rejected: { label: "Rejected", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  approved: { label: "Approved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

interface ParsedScheduleTask {
  day_number: number;
  title: string;
  expected_deliverables: string;
  instructions: string;
  points_reward: number;
}

function parseScheduleTable(rawText: string): ParsedScheduleTask[] {
  if (!rawText.trim()) return [];
  const parsed: ParsedScheduleTask[] = [];
  let autoDay = 1;

  for (const rawLine of rawText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^[|\-\s:]+$/.test(line)) continue;

    let cols: string[] = [];
    if (line.includes("\t")) {
      cols = line.split("\t").map((c) => c.trim()).filter((c) => c !== "");
    } else if (line.includes("|")) {
      cols = line.replace(/^\|+|\|+$/g, "").split("|").map((c) => c.trim());
    } else {
      cols = line.split(/\s{2,}/).map((c) => c.trim()).filter(Boolean);
      if (cols.length < 2 && line.includes(",")) {
        cols = line.split(",").map((c) => c.trim());
      }
    }

    if (cols.length === 0) continue;
    const firstLower = cols[0].toLowerCase();
    if (
      firstLower === "day" ||
      firstLower === "day no" ||
      firstLower === "day #" ||
      firstLower === "sr" ||
      (cols[1] && cols[1].toLowerCase().includes("assigned task"))
    ) {
      continue;
    }

    const dayMatch = firstLower.match(/^(?:day\s*)?0*(\d+)$/);
    let dayNum = autoDay;
    let title = "";
    let expected = "";
    let instructions = "";

    if (dayMatch && cols.length >= 2) {
      dayNum = Math.max(1, Number(dayMatch[1]));
      title = cols[1] || "";
      expected = cols[2] || "";
      instructions = cols[3] || "";
    } else {
      title = cols[0] || "";
      expected = cols[1] || "";
      instructions = cols[2] || "";
    }

    if (!title.trim()) continue;
    const finalInstructions =
      instructions.trim() ||
      `Complete Day ${String(dayNum).padStart(2, "0")}: ${title.trim()}.${
        expected.trim() ? `\n\nExpected Output:\n${expected.trim()}` : ""
      }`;

    parsed.push({
      day_number: dayNum,
      title: title.trim(),
      expected_deliverables: expected.trim(),
      instructions: finalInstructions,
      points_reward: 25,
    });
    autoDay = Math.max(autoDay + 1, dayNum + 1);
  }

  return parsed;
}

function TaskStatusPill({ status }: { status: ProjectTaskStatus }) {
  const meta = STATUS_BADGE_MAP[status] || STATUS_BADGE_MAP.locked;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${meta.cls}`}>
      {meta.label}
    </span>
  );
}

export function AdminProjectsTab({ initialSubView = "projects", onChanged }: AdminProjectsTabProps) {
  const [subView, setSubView] = useState<SubView>(initialSubView);
  const [projects, setProjects] = useState<InternProjectAdmin[]>([]);

  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);
  const [students, setStudents] = useState<InternUser[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Project create/edit modal state
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProject, setEditingProject] = useState<InternProjectAdmin | null>(null);
  const [projName, setProjName] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projObjectives, setProjObjectives] = useState("");
  const [projStartDate, setProjStartDate] = useState("");
  const [projDuration, setProjDuration] = useState("15");
  const [projStatus, setProjStatus] = useState<"active" | "paused" | "archived">("active");
  const [projAssignedIds, setProjAssignedIds] = useState<string[]>([]);
  const [projBulkSchedule, setProjBulkSchedule] = useState("");

  // Bulk schedule import modal state (existing project)
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [bulkReplace, setBulkReplace] = useState(false);

  // Daily task create/edit form state
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<ProjectDailyTaskAdmin | null>(null);
  const [taskDayNumber, setTaskDayNumber] = useState("1");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskInstructions, setTaskInstructions] = useState("");
  const [taskDeliverables, setTaskDeliverables] = useState("");
  const [taskPoints, setTaskPoints] = useState("25");
  const [taskLinksText, setTaskLinksText] = useState("");
  const [taskChecklistText, setTaskChecklistText] = useState("");

  // Assign interns panel
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignSelectedIds, setAssignSelectedIds] = useState<string[]>([]);

  // Submissions review state
  const [submissions, setSubmissions] = useState<ProjectTaskSubmissionItem[]>([]);
  const [reviewStatusFilter, setReviewStatusFilter] = useState<string>("all");
  const [reviewProjectFilter, setReviewProjectFilter] = useState<string>("");
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [pointsMap, setPointsMap] = useState<Record<string, string>>({});
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  // Assignment progress inspector state
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>("");
  const [assignmentDetail, setAssignmentDetail] = useState<{
    assignment: ProjectAssignmentSummary;
    timeline: AdminAssignmentTimelineRow[];
  } | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [reopenFeedbackMap, setReopenFeedbackMap] = useState<Record<string, string>>({});

  const loadCore = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, studRes] = await Promise.all([
        internApiFetch<{ projects: InternProjectAdmin[] }>("/admin/projects"),
        internApiFetch<{ students: InternUser[] }>("/admin/students"),
      ]);
      setProjects(projRes.projects);
      setStudents(studRes.students);
      setSelectedProjectId((prev) => {
        if (prev && projRes.projects.some((p) => p.id === prev)) return prev;
        return projRes.projects[0]?.id ?? null;
      });
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSubmissions = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (reviewStatusFilter && reviewStatusFilter !== "all") {
        qs.set("status", reviewStatusFilter);
      }
      if (reviewProjectFilter) {
        qs.set("project_id", reviewProjectFilter);
      }
      const query = qs.toString() ? `?${qs.toString()}` : "";
      const res = await internApiFetch<{ submissions: ProjectTaskSubmissionItem[] }>(
        `/admin/projects/submissions${query}`
      );
      setSubmissions(res.submissions);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load project submissions.");
    }
  }, [reviewStatusFilter, reviewProjectFilter]);

  const loadAssignmentProgress = useCallback(async (assignmentId: string) => {
    if (!assignmentId) {
      setAssignmentDetail(null);
      return;
    }
    setLoadingProgress(true);
    try {
      const res = await internApiFetch<{
        assignment: ProjectAssignmentSummary;
        timeline: AdminAssignmentTimelineRow[];
      }>(`/admin/projects/assignments/${assignmentId}/progress`);
      setAssignmentDetail(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load intern progress.");
    } finally {
      setLoadingProgress(false);
    }
  }, []);

  useEffect(() => {
    loadCore();
  }, [loadCore]);

  useEffect(() => {
    if (subView === "reviews") {
      loadSubmissions();
    }
  }, [subView, loadSubmissions]);

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || null;

  useEffect(() => {
    if (subView === "progress") {
      const allAssignments = projects.flatMap((p) => p.assignments || []);
      if (selectedAssignmentId && allAssignments.some((a) => a.id === selectedAssignmentId)) {
        loadAssignmentProgress(selectedAssignmentId);
      } else if (selectedProject?.assignments?.[0]) {
        setSelectedAssignmentId(selectedProject.assignments[0].id);
        loadAssignmentProgress(selectedProject.assignments[0].id);
      } else if (allAssignments[0]) {
        setSelectedAssignmentId(allAssignments[0].id);
        loadAssignmentProgress(allAssignments[0].id);
      } else {
        setAssignmentDetail(null);
      }
    }
  }, [subView, projects, selectedProject, selectedAssignmentId, loadAssignmentProgress]);

  const notifySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setErrorMsg(null);
  };

  // --- Project CRUD handlers ---
  const openCreateProject = () => {
    setEditingProject(null);
    setProjName("");
    setProjDesc("");
    setProjObjectives("");
    setProjStartDate("");
    setProjDuration("15");
    setProjStatus("active");
    setProjAssignedIds([]);
    setProjBulkSchedule("");
    setShowProjectForm(true);
  };

  const openEditProject = (proj: InternProjectAdmin) => {
    setEditingProject(proj);
    setProjName(proj.name);
    setProjDesc(proj.description);
    setProjObjectives(proj.objectives);
    setProjStartDate(proj.start_date || "");
    setProjDuration(String(proj.duration_days));
    setProjStatus(proj.status);
    setShowProjectForm(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;
    setBusyKey("save-project");
    setErrorMsg(null);
    try {
      const payload: Record<string, unknown> = {
        name: projName.trim(),
        description: projDesc.trim(),
        objectives: projObjectives.trim(),
        start_date: projStartDate || null,
        duration_days: Math.max(1, Number(projDuration) || 15),
        status: projStatus,
      };
      if (editingProject) {
        await internApiFetch(`/admin/projects/${editingProject.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notifySuccess("Project updated.");
      } else {
        const parsedTasks = parseScheduleTable(projBulkSchedule);
        if (parsedTasks.length > 0) {
          payload.daily_tasks = parsedTasks;
          payload.duration_days = Math.max(parsedTasks.length, Number(projDuration) || parsedTasks.length);
        }
        payload.assigned_intern_ids = projAssignedIds;
        const res = await internApiFetch<{ project: InternProjectAdmin }>("/admin/projects", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSelectedProjectId(res.project.id);
        notifySuccess(
          parsedTasks.length > 0
            ? `Project created with ${parsedTasks.length} daily tasks (Day 01 unlocked, remaining days session-locked).`
            : "Project created."
        );
      }
      setShowProjectForm(false);
      await loadCore();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save project.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleQuickProjectStatus = async (proj: InternProjectAdmin, statusVal: "active" | "paused" | "archived") => {
    setBusyKey(`proj-status-${proj.id}`);
    try {
      await internApiFetch(`/admin/projects/${proj.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: statusVal }),
      });
      notifySuccess(`Project marked ${statusVal}.`);
      await loadCore();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update project status.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteProject = async (proj: InternProjectAdmin) => {
    if (!window.confirm(`Delete "${proj.name}" and all its daily tasks and submissions?`)) return;
    setBusyKey(`proj-del-${proj.id}`);
    try {
      await internApiFetch(`/admin/projects/${proj.id}`, { method: "DELETE" });
      notifySuccess("Project deleted.");
      await loadCore();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete project.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDuplicateProject = async (proj: InternProjectAdmin) => {
    setBusyKey(`proj-dup-${proj.id}`);
    try {
      const res = await internApiFetch<{ project: InternProjectAdmin }>(
        `/admin/projects/${proj.id}/duplicate`,
        { method: "POST", body: JSON.stringify({}) }
      );
      setSelectedProjectId(res.project.id);
      notifySuccess(`Duplicated template "${res.project.name}".`);
      await loadCore();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to duplicate project template.");
    } finally {
      setBusyKey(null);
    }
  };

  // --- Assign interns handler ---
  const openAssignModal = (proj: InternProjectAdmin) => {
    setAssignSelectedIds((proj.assignments || []).map((a) => a.intern));
    setAssignModalOpen(true);
  };

  const handleSaveAssignments = async () => {
    if (!selectedProject) return;
    setBusyKey("assign-interns");
    try {
      await internApiFetch(`/admin/projects/${selectedProject.id}/assign`, {
        method: "POST",
        body: JSON.stringify({ intern_ids: assignSelectedIds, mode: "sync" }),
      });
      setAssignModalOpen(false);
      notifySuccess("Intern assignments updated (Day 01 automatically unlocked for newly assigned interns).");
      await loadCore();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update assignments.");
    } finally {
      setBusyKey(null);
    }
  };

  // --- Daily Task handlers ---
  const openAddTask = (proj: InternProjectAdmin) => {
    setEditingTask(null);
    setTaskDayNumber(String((proj.daily_tasks?.length || 0) + 1));
    setTaskTitle("");
    setTaskInstructions("");
    setTaskDeliverables("");
    setTaskPoints("25");
    setTaskLinksText("");
    setTaskChecklistText("");
    setShowTaskForm(true);
  };

  const openEditTask = (task: ProjectDailyTaskAdmin) => {
    setEditingTask(task);
    setTaskDayNumber(String(task.day_number));
    setTaskTitle(task.title);
    setTaskInstructions(task.instructions);
    setTaskDeliverables(task.expected_deliverables);
    setTaskPoints(String(task.points_reward));
    setTaskLinksText(
      (task.reference_links || [])
        .map((l) => (l.label && l.label !== l.url ? `${l.label} | ${l.url}` : l.url))
        .join("\n")
    );
    setTaskChecklistText((task.checklist_items || []).map((c) => c.title).join("\n"));
    setShowTaskForm(true);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !taskTitle.trim() || !taskInstructions.trim()) return;

    const reference_links = taskLinksText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        if (line.includes("|")) {
          const [label, ...rest] = line.split("|");
          const url = rest.join("|").trim();
          return { label: label.trim() || url, url };
        }
        return { label: line, url: line };
      });

    const checklist_items = taskChecklistText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((title) => ({ title, is_required: true }));

    setBusyKey("save-task");
    try {
      const payload = {
        day_number: Math.max(1, Number(taskDayNumber) || 1),
        title: taskTitle.trim(),
        instructions: taskInstructions.trim(),
        expected_deliverables: taskDeliverables.trim(),
        points_reward: Math.max(0, Number(taskPoints) || 0),
        reference_links,
        checklist_items,
      };
      if (editingTask) {
        await internApiFetch(`/admin/projects/tasks/${editingTask.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        notifySuccess(`Day ${payload.day_number} updated.`);
      } else {
        await internApiFetch(`/admin/projects/${selectedProject.id}/tasks`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notifySuccess(`Day ${payload.day_number} added.`);
      }
      setShowTaskForm(false);
      await loadCore();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save daily task.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteTask = async (task: ProjectDailyTaskAdmin) => {
    if (!window.confirm(`Delete Day ${task.day_number}: ${task.title}?`)) return;
    setBusyKey(`del-task-${task.id}`);
    try {
      await internApiFetch(`/admin/projects/tasks/${task.id}`, { method: "DELETE" });
      notifySuccess("Task deleted and sequence renumbered.");
      await loadCore();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete task.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleMoveTask = async (index: number, direction: -1 | 1) => {
    if (!selectedProject) return;
    const tasks = [...(selectedProject.daily_tasks || [])];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= tasks.length) return;
    [tasks[index], tasks[targetIdx]] = [tasks[targetIdx], tasks[index]];
    setBusyKey(`reorder-${tasks[targetIdx].id}`);
    try {
      await internApiFetch(`/admin/projects/${selectedProject.id}/tasks/reorder`, {
        method: "POST",
        body: JSON.stringify({ ordered_task_ids: tasks.map((t) => t.id) }),
      });
      await loadCore();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to reorder tasks.");
    } finally {
      setBusyKey(null);
    }
  };

  // --- Review & Unlock handlers ---
  const handleSubmissionReview = async (
    sub: ProjectTaskSubmissionItem,
    action: "under_review" | "approve" | "reject" | "request_changes"
  ) => {
    const feedback = (feedbackMap[sub.id] ?? sub.admin_feedback ?? "").trim();
    if ((action === "reject" || action === "request_changes") && !feedback) {
      setErrorMsg("Please enter review feedback before rejecting or requesting changes.");
      return;
    }
    setBusyKey(`rev-${sub.id}-${action}`);
    setErrorMsg(null);
    try {
      const payload: Record<string, unknown> = { action, admin_feedback: feedback };
      if (action === "approve") {
        const ptsRaw = pointsMap[sub.id];
        payload.points_awarded = ptsRaw ? Number(ptsRaw) : sub.task_points_reward;
      }
      await internApiFetch(`/admin/projects/submissions/${sub.id}/review`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      notifySuccess(
        action === "approve"
          ? `Day ${String(sub.day_number).padStart(2, "0")} approved. Next day stays locked until you unlock it.`
          : `Submission updated (${action.replace("_", " ")}).`
      );
      await Promise.all([loadSubmissions(), loadCore()]);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Review failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleUnlockNextDay = async (assignmentId: string, force = false) => {
    setBusyKey(`unlock-next-${assignmentId}`);
    setErrorMsg(null);
    try {
      const res = await internApiFetch<{ detail: string }>(
        `/admin/projects/assignments/${assignmentId}/unlock-next`,
        {
          method: "POST",
          body: JSON.stringify({ force }),
        }
      );
      notifySuccess(res.detail);
      await Promise.all([
        loadCore(),
        subView === "reviews" ? loadSubmissions() : Promise.resolve(),
        selectedAssignmentId === assignmentId ? loadAssignmentProgress(assignmentId) : Promise.resolve(),
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not unlock next day.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleUnlockSpecificTask = async (assignmentId: string, taskId: string) => {
    setBusyKey(`unlock-task-${taskId}`);
    try {
      const res = await internApiFetch<{ detail: string }>(
        `/admin/projects/assignments/${assignmentId}/tasks/${taskId}/unlock`,
        { method: "POST" }
      );
      notifySuccess(res.detail);
      await Promise.all([loadCore(), loadAssignmentProgress(assignmentId)]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to unlock task.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleBulkImportTasks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    const parsedTasks = parseScheduleTable(bulkText);
    if (parsedTasks.length === 0) {
      setErrorMsg("Could not parse any rows. Paste Day, Assigned task, and Expected output columns.");
      return;
    }

    setBusyKey("bulk-import");
    setErrorMsg(null);
    try {
      const res = await internApiFetch<{ detail: string }>(
        `/admin/projects/${selectedProject.id}/tasks/bulk`,
        {
          method: "POST",
          body: JSON.stringify({
            daily_tasks: parsedTasks,
            replace_existing: bulkReplace,
            update_duration: true,
          }),
        }
      );
      setShowBulkModal(false);
      setBulkText("");
      notifySuccess(res.detail);
      await loadCore();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Bulk import failed.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleUpdateAssignmentStatus = async (
    assignmentId: string,
    statusValue: "active" | "paused" | "completed"
  ) => {
    setBusyKey(`assign-status-${assignmentId}`);
    setErrorMsg(null);
    try {
      await internApiFetch(`/admin/projects/assignments/${assignmentId}/progress`, {
        method: "PATCH",
        body: JSON.stringify({ status: statusValue }),
      });
      notifySuccess(`Assignment marked ${statusValue}.`);
      await Promise.all([loadCore(), loadAssignmentProgress(assignmentId)]);
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update assignment status.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemoveInternAssignment = async (assignmentId: string, label: string) => {
    if (
      !window.confirm(
        `Remove assignment "${label}" for this intern? Submitted history for this assignment will also be removed.`
      )
    ) {
      return;
    }
    setBusyKey(`assign-delete-${assignmentId}`);
    setErrorMsg(null);
    try {
      await internApiFetch(`/admin/projects/assignments/${assignmentId}/progress`, {
        method: "DELETE",
      });
      notifySuccess("Project assignment removed.");
      setSelectedAssignmentId("");
      setAssignmentDetail(null);
      await loadCore();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to remove assignment.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleLockSpecificTask = async (assignmentId: string, taskId: string) => {
    setBusyKey(`lock-task-${taskId}`);
    setErrorMsg(null);
    try {
      const res = await internApiFetch<{ detail: string }>(
        `/admin/projects/assignments/${assignmentId}/tasks/${taskId}/lock`,
        { method: "POST" }
      );
      notifySuccess(res.detail);
      await Promise.all([loadCore(), loadAssignmentProgress(assignmentId)]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to session-lock task.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleLockFutureTasks = async (assignmentId: string, keepUntilDay = 1) => {
    setBusyKey(`lock-future-${assignmentId}`);
    setErrorMsg(null);
    try {
      const res = await internApiFetch<{ detail: string }>(
        `/admin/projects/assignments/${assignmentId}/lock-future`,
        {
          method: "POST",
          body: JSON.stringify({ keep_until_day: keepUntilDay }),
        }
      );
      notifySuccess(res.detail);
      await Promise.all([loadCore(), loadAssignmentProgress(assignmentId)]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to session-lock coming days.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleReopenTask = async (assignmentId: string, taskId: string) => {
    const feedback = (reopenFeedbackMap[taskId] || feedbackMap[taskId] || "").trim();
    setBusyKey(`reopen-task-${taskId}`);
    try {
      const res = await internApiFetch<{ detail: string }>(
        `/admin/projects/assignments/${assignmentId}/tasks/${taskId}/reopen`,
        {
          method: "POST",
          body: JSON.stringify({ feedback }),
        }
      );
      notifySuccess(res.detail);
      await Promise.all([
        loadCore(),
        subView === "reviews" ? loadSubmissions() : Promise.resolve(),
        selectedAssignmentId === assignmentId ? loadAssignmentProgress(assignmentId) : Promise.resolve(),
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to reopen task.");
    } finally {
      setBusyKey(null);
    }
  };

  const totalPendingProjectReviews = projects.reduce((sum, p) => sum + (p.pending_reviews || 0), 0);
  const allAssignments = projects.flatMap((p) => p.assignments || []);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-12 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sub-navigation bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubView("projects")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              subView === "projects"
                ? "bg-[#12131A] text-white"
                : "bg-stone-100 text-zinc-700 hover:bg-stone-200"
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Projects & Daily Tasks</span>
            <span className="px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-bold">
              {projects.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubView("reviews")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              subView === "reviews"
                ? "bg-[#12131A] text-white"
                : "bg-stone-100 text-zinc-700 hover:bg-stone-200"
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Submission Reviews & Unlocking</span>
            {totalPendingProjectReviews > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[10px] font-bold">
                {totalPendingProjectReviews}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubView("progress")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              subView === "progress"
                ? "bg-[#12131A] text-white"
                : "bg-stone-100 text-zinc-700 hover:bg-stone-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Intern Day-Wise Progress</span>
          </button>
        </div>

        <button
          type="button"
          onClick={openCreateProject}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Project</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-3">
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="text-rose-600 font-bold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between gap-3">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg(null)} className="text-emerald-700 font-bold cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* ===================================================================
          SUBVIEW 1: PROJECTS & DAILY TASKS BUILDER
      =================================================================== */}
      {subView === "projects" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Project List */}
          <div className="lg:col-span-4 space-y-3">
            {projects.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center">
                <FolderKanban className="w-8 h-8 text-zinc-400 mx-auto" />
                <h3 className="text-sm font-bold text-zinc-900 mt-3">No Projects Created Yet</h3>
                <p className="text-xs text-zinc-500 mt-1">
                  Create a reusable internship project, configure Day 01..N tasks, and assign interns.
                </p>
                <button
                  type="button"
                  onClick={openCreateProject}
                  className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create First Project</span>
                </button>
              </div>
            ) : (
              projects.map((proj) => {
                const selected = proj.id === selectedProject?.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => setSelectedProjectId(proj.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      selected
                        ? "bg-white border-[#6D28D9] ring-2 ring-[#6D28D9]/15"
                        : "bg-white border-stone-200 hover:border-stone-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-zinc-900 leading-snug">{proj.name}</h3>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          proj.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : proj.status === "paused"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {proj.status}
                      </span>
                    </div>
                    {proj.description && (
                      <p className="text-xs text-zinc-500 line-clamp-2 mt-1">{proj.description}</p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-zinc-600">
                      <span className="px-2 py-0.5 rounded bg-stone-100 font-medium">
                        {proj.daily_tasks?.length || 0} / {proj.duration_days} Days
                      </span>
                      <span className="px-2 py-0.5 rounded bg-stone-100 font-medium">
                        {proj.assignments?.length || 0} Interns
                      </span>
                      {(proj.pending_reviews || 0) > 0 && (
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold">
                          {proj.pending_reviews} Pending
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Selected Project Details & Task Sequence */}
          <div className="lg:col-span-8">
            {selectedProject ? (
              <div className="space-y-5">
                {/* Project Header Card */}
                <div className="bg-white rounded-2xl border border-stone-200 p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                          Project Workspace
                        </span>
                        <span className="text-[11px] text-zinc-400">•</span>
                        <span className="text-[11px] font-semibold text-zinc-500">
                          Duration: {selectedProject.duration_days} Days
                        </span>
                        {selectedProject.start_date && (
                          <>
                            <span className="text-[11px] text-zinc-400">•</span>
                            <span className="text-[11px] font-semibold text-zinc-500 inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Start: {selectedProject.start_date}
                            </span>
                          </>
                        )}
                      </div>
                      <h2 className="font-intern-serif text-xl sm:text-2xl font-bold text-zinc-900 mt-1">
                        {selectedProject.name}
                      </h2>
                      {selectedProject.description && (
                        <p className="text-xs text-zinc-600 mt-2 leading-relaxed">{selectedProject.description}</p>
                      )}
                      {selectedProject.objectives && (
                        <div className="mt-3 p-3 rounded-xl bg-[#FAF9F7] border border-stone-200 text-xs text-zinc-700">
                          <span className="font-bold text-zinc-900">Objectives: </span>
                          {selectedProject.objectives}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditProject(selectedProject)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-zinc-700 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateProject(selectedProject)}
                        disabled={busyKey === `proj-dup-${selectedProject.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-zinc-700 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplicate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openAssignModal(selectedProject)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 text-xs font-semibold text-[#6D28D9] cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Assign Interns ({selectedProject.assignments?.length || 0})</span>
                      </button>
                      {selectedProject.status === "active" ? (
                        <button
                          type="button"
                          onClick={() => handleQuickProjectStatus(selectedProject, "paused")}
                          disabled={busyKey === `proj-status-${selectedProject.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-800 cursor-pointer"
                        >
                          <PauseCircle className="w-3.5 h-3.5" />
                          <span>Pause</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleQuickProjectStatus(selectedProject, "active")}
                          disabled={busyKey === `proj-status-${selectedProject.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-700 cursor-pointer"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>Activate</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(selectedProject)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Assigned Interns Strip */}
                  {selectedProject.assignments && selectedProject.assignments.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-stone-200">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
                        Assigned Interns (Click to Inspect & Unlock Days)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedProject.assignments.map((asn) => (
                          <button
                            key={asn.id}
                            type="button"
                            onClick={() => {
                              setSelectedAssignmentId(asn.id);
                              setSubView("progress");
                            }}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-50 hover:bg-violet-50 border border-stone-200 hover:border-violet-200 text-xs cursor-pointer transition-colors"
                          >
                            <span className="font-semibold text-zinc-900">{asn.intern_name}</span>
                            <span className="text-[11px] font-intern-mono text-zinc-500">
                              {asn.completed_days}/{asn.total_days}
                            </span>
                            {asn.current_day && (
                              <span className="text-[10px] font-bold text-[#6D28D9]">
                                Day {String(asn.current_day.day_number).padStart(2, "0")}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Daily Task Sequence Card */}
                <div className="bg-white rounded-2xl border border-stone-200 p-6">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-base font-bold text-zinc-900">
                        Daily Task Sequence ({selectedProject.daily_tasks?.length || 0})
                      </h3>
                      <p className="text-xs text-zinc-500">
                        Day 01 unlocks automatically upon assignment. Days 02+ remain locked until explicitly unlocked by admin.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBulkText("");
                          setBulkReplace(false);
                          setShowBulkModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-violet-200 bg-violet-50 hover:bg-violet-100 text-[#6D28D9] text-xs font-semibold cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Bulk Paste Schedule</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openAddTask(selectedProject)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Daily Task</span>
                      </button>
                    </div>
                  </div>

                  {!selectedProject.daily_tasks || selectedProject.daily_tasks.length === 0 ? (
                    <div className="p-8 rounded-xl border border-dashed border-stone-300 text-center text-xs text-zinc-500">
                      No daily tasks defined yet. Click &ldquo;Add Daily Task&rdquo; to create Day 01.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedProject.daily_tasks.map((task, idx) => (
                        <div
                          key={task.id}
                          className="p-4 rounded-xl border border-stone-200 bg-[#FAF9F7] flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                        >
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-[#12131A] text-white text-[11px] font-bold font-intern-mono">
                                Day {String(task.day_number).padStart(2, "0")}
                              </span>
                              <h4 className="text-sm font-bold text-zinc-900">{task.title}</h4>
                              <span className="px-2 py-0.5 rounded bg-violet-50 border border-violet-200 text-[#6D28D9] text-[11px] font-semibold">
                                +{task.points_reward} pts
                              </span>
                            </div>
                            <p className="text-xs text-zinc-600 line-clamp-2 whitespace-pre-line">
                              {task.instructions}
                            </p>
                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500">
                              <span>{task.checklist_items?.length || 0} checklist items</span>
                              <span>•</span>
                              <span>{task.reference_links?.length || 0} reference links</span>
                              {task.expected_deliverables && (
                                <>
                                  <span>•</span>
                                  <span className="truncate max-w-xs">Deliverable: {task.expected_deliverables}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleMoveTask(idx, -1)}
                              disabled={idx === 0 || busyKey === `reorder-${task.id}`}
                              title="Move Up"
                              className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5 text-zinc-700" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveTask(idx, 1)}
                              disabled={
                                idx === selectedProject.daily_tasks.length - 1 ||
                                busyKey === `reorder-${task.id}`
                              }
                              title="Move Down"
                              className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5 text-zinc-700" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditTask(task)}
                              title="Edit Task"
                              className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-zinc-700" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTask(task)}
                              disabled={busyKey === `del-task-${task.id}`}
                              title="Delete Task"
                              className="p-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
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
        </div>
      )}

      {/* ===================================================================
          SUBVIEW 2: PROJECT SUBMISSION REVIEWS & EXPLICIT NEXT-DAY UNLOCK
      =================================================================== */}
      {subView === "reviews" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {["all", "submitted", "under_review", "changes_requested", "approved", "rejected"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setReviewStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    reviewStatusFilter === st
                      ? "bg-[#6D28D9] text-white"
                      : "bg-stone-100 text-zinc-700 hover:bg-stone-200"
                  }`}
                >
                  {st.replace("_", " ")}
                </button>
              ))}
            </div>

            <select
              value={reviewProjectFilter}
              onChange={(e) => setReviewProjectFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-medium text-zinc-800 bg-white"
            >
              <option value="">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {submissions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-xs text-zinc-500">
              No project task submissions match the selected filters.
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => (
                <div key={sub.id} className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#12131A] text-white text-[11px] font-bold font-intern-mono">
                          Day {String(sub.day_number).padStart(2, "0")}
                        </span>
                        <h3 className="text-sm font-bold text-zinc-900">{sub.task_title}</h3>
                        <TaskStatusPill status={sub.status} />
                      </div>
                      <p className="text-xs text-zinc-600 mt-1">
                        Intern: <span className="font-semibold text-zinc-900">{sub.intern_name}</span> (@{sub.intern_username}) • Project:{" "}
                        <span className="font-semibold text-zinc-900">{sub.project_name}</span>
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-0.5 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Submitted: {new Date(sub.submitted_at).toLocaleString()}
                      </p>
                    </div>

                    {sub.points_awarded > 0 && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 shrink-0">
                        +{sub.points_awarded} pts awarded
                      </span>
                    )}
                  </div>

                  {/* Work Summary & Reference Links */}
                  <div className="p-3.5 rounded-xl bg-[#FAF9F7] border border-stone-200 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Work Summary</div>
                    <p className="text-xs text-zinc-800 whitespace-pre-line">{sub.work_summary}</p>
                    {sub.reference_urls && sub.reference_urls.length > 0 && (
                      <div className="pt-2 border-t border-stone-200 flex flex-wrap gap-2">
                        {sub.reference_urls.map((url, idx) => (
                          <a
                            key={idx}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-[11px] font-medium text-[#6D28D9] hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span className="truncate max-w-xs">{url}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Multi-Screenshot Gallery */}
                  {sub.attachments && sub.attachments.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
                        Uploaded Screenshots ({sub.attachments.length})
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {sub.attachments.map((att) => (
                          <button
                            key={att.id}
                            type="button"
                            onClick={() => setPreviewImg(att.file_url)}
                            className="group relative rounded-xl overflow-hidden border border-stone-200 bg-stone-50 aspect-video cursor-pointer"
                          >
                            <img
                              src={att.file_url}
                              alt={att.filename || "Submission screenshot"}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] px-2 py-1 truncate text-left">
                              {att.filename || "Screenshot"}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Admin Controls: Feedback + Points + Approval + Separate Next-Day Unlock */}
                  <div className="pt-3 border-t border-stone-200 grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
                    <div className="lg:col-span-6">
                      <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                        Admin Review Feedback
                      </label>
                      <input
                        type="text"
                        value={feedbackMap[sub.id] ?? sub.admin_feedback ?? ""}
                        onChange={(e) => setFeedbackMap((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                        placeholder="Add feedback for approval, requested corrections, or rejection..."
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#6D28D9]"
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                        Points Award
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={pointsMap[sub.id] ?? String(sub.task_points_reward)}
                        onChange={(e) => setPointsMap((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#6D28D9]"
                      />
                    </div>
                    <div className="lg:col-span-4 flex flex-wrap gap-2 justify-end">
                      {sub.status !== "approved" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSubmissionReview(sub, "approve")}
                            disabled={busyKey === `rev-${sub.id}-approve`}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSubmissionReview(sub, "request_changes")}
                            disabled={busyKey === `rev-${sub.id}-request_changes`}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Request Changes</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSubmissionReview(sub, "reject")}
                            disabled={busyKey === `rev-${sub.id}-reject`}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}

                      {sub.status === "approved" && sub.next_day && !sub.next_day.is_unlocked && (
                        <button
                          type="button"
                          onClick={() => handleUnlockNextDay(sub.assignment, false)}
                          disabled={busyKey === `unlock-next-${sub.assignment}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Unlock Day {String(sub.next_day.day_number).padStart(2, "0")}</span>
                        </button>
                      )}

                      {sub.status === "approved" && sub.next_day?.is_unlocked && (
                        <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-violet-50 border border-violet-200 text-xs font-semibold text-[#6D28D9]">
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Day {String(sub.next_day.day_number).padStart(2, "0")} Unlocked</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleReopenTask(sub.assignment, sub.task)}
                        disabled={busyKey === `reopen-task-${sub.task}`}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-zinc-700 text-xs font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reopen Current Task</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================
          SUBVIEW 3: PER-INTERN DAY-WISE PROGRESS & EXPLICIT UNLOCKER
      =================================================================== */}
      {subView === "progress" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1">
              <label className="text-xs font-bold text-zinc-700 shrink-0">Intern Assignment:</label>
              <select
                value={selectedAssignmentId}
                onChange={(e) => setSelectedAssignmentId(e.target.value)}
                className="w-full max-w-md px-3 py-2 rounded-xl border border-stone-200 text-xs font-medium text-zinc-900 bg-white"
              >
                {allAssignments.length === 0 && <option value="">No project assignments yet</option>}
                {allAssignments.map((asn) => (
                  <option key={asn.id} value={asn.id}>
                    {asn.intern_name} (@{asn.intern_username}) — {asn.project_name}
                  </option>
                ))}
              </select>
            </div>

            {assignmentDetail && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={assignmentDetail.assignment.status}
                  onChange={(e) =>
                    handleUpdateAssignmentStatus(
                      assignmentDetail.assignment.id,
                      e.target.value as "active" | "paused" | "completed"
                    )
                  }
                  disabled={busyKey === `assign-status-${assignmentDetail.assignment.id}`}
                  aria-label="Assignment status"
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-zinc-800 text-xs font-semibold cursor-pointer"
                >
                  <option value="active">Status: Active</option>
                  <option value="paused">Status: Paused</option>
                  <option value="completed">Status: Completed</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    handleRemoveInternAssignment(
                      assignmentDetail.assignment.id,
                      `${assignmentDetail.assignment.intern_name} — ${assignmentDetail.assignment.project_name}`
                    )
                  }
                  disabled={busyKey === `assign-delete-${assignmentDetail.assignment.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Unassign</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLockFutureTasks(assignmentDetail.assignment.id, 1)}
                  disabled={busyKey === `lock-future-${assignmentDetail.assignment.id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-zinc-800 text-xs font-semibold cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Session-Lock Coming Days</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleUnlockNextDay(assignmentDetail.assignment.id, false)}
                  disabled={busyKey === `unlock-next-${assignmentDetail.assignment.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Unlock Next Day</span>
                </button>
              </div>
            )}
          </div>

          {loadingProgress ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
            </div>
          ) : assignmentDetail ? (
            <div className="space-y-4">
              {/* Metrics Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-white rounded-2xl border border-stone-200 p-4">
                  <div className="text-[11px] font-semibold text-zinc-500">Completed Days</div>
                  <div className="text-xl font-bold text-emerald-700 mt-1">
                    {assignmentDetail.assignment.completed_days}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-4">
                  <div className="text-[11px] font-semibold text-zinc-500">Pending Days</div>
                  <div className="text-xl font-bold text-zinc-900 mt-1">
                    {assignmentDetail.assignment.pending_days}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-4">
                  <div className="text-[11px] font-semibold text-zinc-500">Locked Days</div>
                  <div className="text-xl font-bold text-stone-600 mt-1">
                    {assignmentDetail.assignment.locked_days}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-4">
                  <div className="text-[11px] font-semibold text-zinc-500">Submitted Tasks</div>
                  <div className="text-xl font-bold text-amber-700 mt-1">
                    {assignmentDetail.assignment.submitted_tasks}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200 p-4">
                  <div className="text-[11px] font-semibold text-zinc-500">Rejected / Changes</div>
                  <div className="text-xl font-bold text-rose-700 mt-1">
                    {assignmentDetail.assignment.rejected_tasks}
                  </div>
                </div>
              </div>

              {/* Day-Wise Timeline */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                <h3 className="text-sm font-bold text-zinc-900">Day-Wise Project Timeline</h3>
                {assignmentDetail.timeline.map((row) => (
                  <div
                    key={row.progress_id}
                    className="p-4 rounded-xl border border-stone-200 bg-[#FAF9F7] flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#12131A] text-white text-[11px] font-bold font-intern-mono">
                          Day {String(row.day_number).padStart(2, "0")}
                        </span>
                        <span className="text-sm font-bold text-zinc-900">{row.title}</span>
                        <TaskStatusPill status={row.status} />
                        {!row.is_unlocked && <Lock className="w-3.5 h-3.5 text-stone-400" />}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        Submissions: {row.submissions_count} • Checklist: {row.completed_checklist_ids.length}/{row.checklist_total}
                        {row.unlocked_at && ` • Unlocked ${new Date(row.unlocked_at).toLocaleDateString()}`}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!row.is_unlocked ? (
                        <button
                          type="button"
                          onClick={() => handleUnlockSpecificTask(assignmentDetail.assignment.id, row.task_id)}
                          disabled={busyKey === `unlock-task-${row.task_id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Unlock Day {String(row.day_number).padStart(2, "0")}</span>
                        </button>
                      ) : (
                        <>
                          <input
                            type="text"
                            value={reopenFeedbackMap[row.task_id] || ""}
                            onChange={(e) =>
                              setReopenFeedbackMap((prev) => ({ ...prev, [row.task_id]: e.target.value }))
                            }
                            placeholder="Optional reopen note..."
                            className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs w-44"
                          />
                          <button
                            type="button"
                            onClick={() => handleReopenTask(assignmentDetail.assignment.id, row.task_id)}
                            disabled={busyKey === `reopen-task-${row.task_id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold text-zinc-800 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reopen Task</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLockSpecificTask(assignmentDetail.assignment.id, row.task_id)}
                            disabled={busyKey === `lock-task-${row.task_id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-700 cursor-pointer"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>Session Lock</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-xs text-zinc-500">
              Assign at least one intern to a project to track day-wise progress.
            </div>
          )}
        </div>
      )}

      {/* ===================================================================
          MODALS: PROJECT FORM / TASK FORM / ASSIGN INTERNS / IMAGE LIGHTBOX
      =================================================================== */}
      {showProjectForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProject}
            className="bg-white rounded-2xl border border-stone-200 max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-intern-serif text-lg font-bold text-zinc-900">
                {editingProject ? "Edit Project" : "Create Internship Project"}
              </h3>
              <button type="button" onClick={() => setShowProjectForm(false)} className="text-zinc-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  placeholder="e.g., Data Analytics Dashboard Build"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Objectives</label>
                <textarea
                  rows={2}
                  value={projObjectives}
                  onChange={(e) => setProjObjectives(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={projStartDate}
                    onChange={(e) => setProjStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    min={1}
                    value={projDuration}
                    onChange={(e) => setProjDuration(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Status</label>
                  <select
                    value={projStatus}
                    onChange={(e) => setProjStatus(e.target.value as "active" | "paused" | "archived")}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              {!editingProject && students.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Assign Interns (Optional)
                  </label>
                  <div className="max-h-36 overflow-y-auto border border-stone-200 rounded-xl p-2 space-y-1">
                    {students.map((st) => {
                      const checked = projAssignedIds.includes(st.id);
                      return (
                        <label key={st.id} className="flex items-center gap-2 px-2 py-1 rounded hover:bg-stone-50 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setProjAssignedIds((prev) =>
                                e.target.checked ? [...prev, st.id] : prev.filter((id) => id !== st.id)
                              )
                            }
                          />
                          <span className="font-medium text-zinc-900">{st.full_name}</span>
                          <span className="text-zinc-500">@{st.username}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {!editingProject && (
                <div className="pt-1 border-t border-stone-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-zinc-700">
                      Paste Daily Task Track (Optional — Auto-sets Day 01..N)
                    </label>
                    {parseScheduleTable(projBulkSchedule).length > 0 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                        {parseScheduleTable(projBulkSchedule).length} Days Detected
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={5}
                    value={projBulkSchedule}
                    onChange={(e) => {
                      const val = e.target.value;
                      setProjBulkSchedule(val);
                      const count = parseScheduleTable(val).length;
                      if (count > 0) setProjDuration(String(count));
                    }}
                    placeholder={"Day\tAssigned task\tExpected output\n01\tAudit existing modules\tAudit document\n02\tStructure syllabus\tTopic mapping"}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-intern-mono"
                  />
                  {parseScheduleTable(projBulkSchedule).length > 0 && (
                    <div className="max-h-36 overflow-y-auto rounded-xl border border-stone-200 bg-[#FAF9F7] divide-y divide-stone-200">
                      {parseScheduleTable(projBulkSchedule).map((row) => (
                        <div key={row.day_number} className="px-3 py-1.5 text-[11px] flex items-center justify-between gap-2">
                          <span className="font-semibold text-zinc-900">
                            <span className="font-intern-mono text-[#6D28D9] mr-1.5">
                              Day {String(row.day_number).padStart(2, "0")}
                            </span>
                            {row.title}
                          </span>
                          <span className="text-zinc-500 truncate max-w-[180px]">{row.expected_deliverables}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowProjectForm(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-zinc-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "save-project"}
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                {busyKey === "save-project" ? "Saving..." : editingProject ? "Save Changes" : "Create Project"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showBulkModal && selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleBulkImportTasks}
            className="bg-white rounded-2xl border border-stone-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-intern-serif text-lg font-bold text-zinc-900">
                  Bulk Paste Daily Track — {selectedProject.name}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Paste rows from Sheets, Excel, or Markdown (Day, Assigned task, Expected output). Day 01 unlocks; coming days remain session-locked.
                </p>
              </div>
              <button type="button" onClick={() => setShowBulkModal(false)} className="text-zinc-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <textarea
              rows={8}
              required
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={"Day\tAssigned task\tExpected output\n01\tPortal audit + content structure\tExisting content audit\n02\tCSE syllabus\tAll subjects, topics, subtopics"}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs font-intern-mono"
            />

            <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={bulkReplace}
                onChange={(e) => setBulkReplace(e.target.checked)}
              />
              <span>Replace existing daily tasks on this project</span>
            </label>

            {parseScheduleTable(bulkText).length > 0 && (
              <div className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-3 space-y-1.5 max-h-48 overflow-y-auto">
                <div className="text-[11px] font-bold text-emerald-700">
                  Preview: {parseScheduleTable(bulkText).length} daily tasks ready to import
                </div>
                {parseScheduleTable(bulkText).map((row) => (
                  <div key={row.day_number} className="text-xs flex items-center justify-between gap-2 py-1 border-t border-stone-200">
                    <span className="font-semibold text-zinc-900">
                      <span className="font-intern-mono text-[#6D28D9] mr-2">
                        Day {String(row.day_number).padStart(2, "0")}
                      </span>
                      {row.title}
                    </span>
                    <span className="text-[11px] text-zinc-500 truncate max-w-xs">{row.expected_deliverables}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-zinc-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "bulk-import"}
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                {busyKey === "bulk-import" ? "Importing..." : "Import Daily Track"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showTaskForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveTask}
            className="bg-white rounded-2xl border border-stone-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-intern-serif text-lg font-bold text-zinc-900">
                {editingTask ? `Edit Day ${editingTask.day_number}` : "Add Daily Project Task"}
              </h3>
              <button type="button" onClick={() => setShowTaskForm(false)} className="text-zinc-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Day Number *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={taskDayNumber}
                  onChange={(e) => setTaskDayNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Points Reward</label>
                <input
                  type="number"
                  min={0}
                  value={taskPoints}
                  onChange={(e) => setTaskPoints(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Detailed Instructions *</label>
              <textarea
                rows={4}
                required
                value={taskInstructions}
                onChange={(e) => setTaskInstructions(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Expected Deliverables</label>
              <textarea
                rows={2}
                value={taskDeliverables}
                onChange={(e) => setTaskDeliverables(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Reference Links (one per line, optional &ldquo;Label | URL&rdquo;)
                </label>
                <textarea
                  rows={3}
                  value={taskLinksText}
                  onChange={(e) => setTaskLinksText(e.target.value)}
                  placeholder="Docs | https://example.com"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Task Checklist Items (one per line)
                </label>
                <textarea
                  rows={3}
                  value={taskChecklistText}
                  onChange={(e) => setTaskChecklistText(e.target.value)}
                  placeholder={"Verify data schema\nPush changes to branch\nCapture screenshots"}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowTaskForm(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-zinc-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "save-task"}
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                {busyKey === "save-task" ? "Saving..." : editingTask ? "Update Task" : "Add Daily Task"}
              </button>
            </div>
          </form>
        </div>
      )}

      {assignModalOpen && selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-intern-serif text-lg font-bold text-zinc-900">
                Assign Interns — {selectedProject.name}
              </h3>
              <button type="button" onClick={() => setAssignModalOpen(false)} className="text-zinc-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto border border-stone-200 rounded-xl p-2 space-y-1">
              {students.map((st) => {
                const checked = assignSelectedIds.includes(st.id);
                return (
                  <label key={st.id} className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-stone-50 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setAssignSelectedIds((prev) =>
                          e.target.checked ? [...prev, st.id] : prev.filter((id) => id !== st.id)
                        )
                      }
                    />
                    <span className="font-semibold text-zinc-900">{st.full_name}</span>
                    <span className="text-zinc-500">@{st.username}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-zinc-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAssignments}
                disabled={busyKey === "assign-interns"}
                className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                {busyKey === "assign-interns" ? "Saving..." : "Save Assignments"}
              </button>
            </div>
          </div>
        </div>
      )}

      {previewImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewImg(null)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewImg(null)}
              className="absolute -top-10 right-0 text-white hover:text-stone-300 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img src={previewImg} alt="Preview" className="w-full max-h-[82vh] object-contain rounded-xl bg-white" />
          </div>
        </div>
      )}
    </div>
  );
}
