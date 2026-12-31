"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Edit3,
  Folder,
  FolderKanban,
  FolderOpen,
  FolderPlus,
  Loader2,
  Lock,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type { InternProjectAdmin, InternUser, ProjectFolderItem } from "@/types/internship";
import { AdminProjectsTab } from "./AdminProjectsTab";
import { InternMultiPicker } from "./InternMultiPicker";

interface AdminFoldersProjectsTabProps {
  selectedInternIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onChanged: () => void;
}

export function AdminFoldersProjectsTab({
  selectedInternIds,
  onSelectionChange,
  onChanged,
}: AdminFoldersProjectsTabProps) {
  const [subMode, setSubMode] = useState<"folders" | "tasks_locks">("folders");

  const [folders, setFolders] = useState<ProjectFolderItem[]>([]);
  const [unfiledCount, setUnfiledCount] = useState(0);
  const [totalProjects, setTotalProjects] = useState(0);
  const [projects, setProjects] = useState<InternProjectAdmin[]>([]);
  const [students, setStudents] = useState<InternUser[]>([]);

  // "ALL" | "UNFILED" | <folderId>
  const [activeFolderKey, setActiveFolderKey] = useState<string>("ALL");

  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Create / Rename Folder Modal
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [editingFolder, setEditingFolder] = useState<ProjectFolderItem | null>(null);
  const [folderName, setFolderName] = useState("");
  const [folderDesc, setFolderDesc] = useState("");

  // Create Project directly inside selected folder
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [projName, setProjName] = useState("");
  const [projFolderId, setProjFolderId] = useState<string>("");
  const [projDifficulty, setProjDifficulty] = useState<"beginner" | "intermediate" | "advanced">(
    "beginner"
  );
  const [projDuration, setProjDuration] = useState("15");
  const [projDesc, setProjDesc] = useState("");
  const [projScheduleText, setProjScheduleText] = useState("");
  const [projStartDate, setProjStartDate] = useState(new Date().toISOString().slice(0, 10));

  // Connect Project to Interns Modal
  const [connectProject, setConnectProject] = useState<InternProjectAdmin | null>(null);
  const [connectStartDate, setConnectStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [connectDueDate, setConnectDueDate] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [fRes, pRes, sRes] = await Promise.all([
        internApiFetch<{
          folders: ProjectFolderItem[];
          unfiled_count: number;
          total_projects: number;
        }>("/admin/project-folders"),
        internApiFetch<{ projects: InternProjectAdmin[] }>("/admin/projects"),
        internApiFetch<{ students: InternUser[] }>("/admin/students"),
      ]);
      setFolders(fRes.folders || []);
      setUnfiledCount(fRes.unfiled_count || 0);
      setTotalProjects(fRes.total_projects || 0);
      setProjects(pRes.projects || []);
      setStudents(sRes.students || []);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load project folders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const activeFolderObj = useMemo(
    () => folders.find((f) => f.id === activeFolderKey) || null,
    [folders, activeFolderKey]
  );

  const visibleProjects = useMemo(() => {
    if (activeFolderKey === "ALL") return projects;
    if (activeFolderKey === "UNFILED") return projects.filter((p) => !p.folder);
    return projects.filter((p) => p.folder === activeFolderKey);
  }, [projects, activeFolderKey]);

  const openCreateFolder = (folder?: ProjectFolderItem) => {
    if (folder) {
      setEditingFolder(folder);
      setFolderName(folder.name);
      setFolderDesc(folder.description || "");
    } else {
      setEditingFolder(null);
      setFolderName("");
      setFolderDesc("");
    }
    setShowFolderForm(true);
  };

  const handleSaveFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    setBusyKey("save-folder");
    setErrorMsg(null);
    try {
      if (editingFolder) {
        await internApiFetch(`/admin/project-folders/${editingFolder.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: folderName.trim(),
            description: folderDesc.trim(),
          }),
        });
        setSuccessMsg(`Renamed folder to "${folderName.trim()}".`);
      } else {
        const res = await internApiFetch<{ folder: ProjectFolderItem }>("/admin/project-folders", {
          method: "POST",
          body: JSON.stringify({
            name: folderName.trim(),
            description: folderDesc.trim(),
          }),
        });
        setSuccessMsg(`Created folder "${res.folder.name}".`);
        setActiveFolderKey(res.folder.id);
      }
      setShowFolderForm(false);
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save folder.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteFolder = async (folder: ProjectFolderItem) => {
    if (
      !confirm(
        `Delete folder "${folder.name}"? Its ${folder.projects_count} project(s) will NOT be deleted — they will move to Unfiled.`
      )
    ) {
      return;
    }
    setBusyKey(`del-folder-${folder.id}`);
    try {
      await internApiFetch(`/admin/project-folders/${folder.id}`, { method: "DELETE" });
      if (activeFolderKey === folder.id) setActiveFolderKey("ALL");
      setSuccessMsg(`Folder "${folder.name}" removed.`);
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete folder.");
    } finally {
      setBusyKey(null);
    }
  };

  const openAddProjectInActiveFolder = () => {
    setProjName("");
    setProjDesc("");
    setProjScheduleText("");
    setProjDuration("15");
    setProjDifficulty("beginner");
    setProjStartDate(new Date().toISOString().slice(0, 10));
    setProjFolderId(
      activeFolderKey !== "ALL" && activeFolderKey !== "UNFILED" ? activeFolderKey : ""
    );
    setShowCreateProject(true);
  };

  const handleCreateProjectInFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;
    setBusyKey("create-proj");
    setErrorMsg(null);
    try {
      const res = await internApiFetch<{ project: InternProjectAdmin }>("/admin/projects", {
        method: "POST",
        body: JSON.stringify({
          name: projName.trim(),
          folder: projFolderId || null,
          difficulty_level: projDifficulty,
          duration_days: Math.max(1, Number(projDuration) || 15),
          start_date: projStartDate || null,
          description: projDesc.trim(),
          raw_schedule: projScheduleText.trim(),
        }),
      });
      setSuccessMsg(
        `Added project "${res.project.name}"${
          res.project.folder_name ? ` inside "${res.project.folder_name}"` : ""
        }.`
      );
      setShowCreateProject(false);
      await loadAll();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to create project.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleMoveProjectFolder = async (projectId: string, nextFolderId: string) => {
    setBusyKey(`move-${projectId}`);
    try {
      await internApiFetch(`/admin/projects/${projectId}`, {
        method: "PATCH",
        body: JSON.stringify({ folder: nextFolderId || null }),
      });
      setSuccessMsg("Moved project to selected folder.");
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to move project.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteProject = async (project: InternProjectAdmin) => {
    if (!confirm(`Delete project "${project.name}" and all its tasks/submissions?`)) return;
    setBusyKey(`del-proj-${project.id}`);
    try {
      await internApiFetch(`/admin/projects/${project.id}`, { method: "DELETE" });
      setSuccessMsg(`Deleted "${project.name}".`);
      await loadAll();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete project.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleConnectProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectProject) return;
    if (selectedInternIds.length === 0) {
      setErrorMsg("Select at least one intern or batch to connect.");
      return;
    }
    setBusyKey("connect-proj");
    setErrorMsg(null);
    try {
      await internApiFetch(`/admin/projects/${connectProject.id}/assign`, {
        method: "POST",
        body: JSON.stringify({
          intern_ids: selectedInternIds,
          mode: "add",
          start_date: connectStartDate || null,
          due_date: connectDueDate || null,
        }),
      });
      setSuccessMsg(
        `Connected "${connectProject.name}" to ${selectedInternIds.length} intern(s).`
      );
      setConnectProject(null);
      await loadAll();
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to assign project.");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Mode Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubMode("folders")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subMode === "folders"
                ? "bg-[#6D28D9] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>Folders &amp; Project Connections ({totalProjects})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode("tasks_locks")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subMode === "tasks_locks"
                ? "bg-[#6D28D9] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Daily Milestone Tasks &amp; Day Locks</span>
          </button>
        </div>
        <span className="text-xs text-slate-500">
          Pick Folder &rarr; Add Projects inside that folder &rarr; Connect to Interns/Batch.
        </span>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {subMode === "tasks_locks" ? (
        <AdminProjectsTab
          initialSubView="projects"
          onChanged={() => {
            loadAll();
            onChanged();
          }}
        />
      ) : loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: PROJECT FOLDERS */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Folder className="w-4 h-4 text-[#6D28D9]" />
                <span>Project Folders</span>
              </h3>
              <button
                type="button"
                onClick={() => openCreateFolder()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-[11px] font-semibold cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>New Folder</span>
              </button>
            </div>

            <div className="space-y-1.5">
              {/* All Projects */}
              <button
                type="button"
                onClick={() => setActiveFolderKey("ALL")}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  activeFolderKey === "ALL"
                    ? "bg-violet-50 text-[#6D28D9] border border-violet-200"
                    : "hover:bg-slate-50 text-slate-700 border border-transparent"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <FolderOpen className="w-4 h-4" />
                  <span>All Projects</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px]">
                  {totalProjects}
                </span>
              </button>

              {/* Named Folders */}
              {folders.map((folder) => {
                const active = activeFolderKey === folder.id;
                return (
                  <div
                    key={folder.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-colors ${
                      active
                        ? "bg-violet-50 border-violet-200 text-[#6D28D9]"
                        : "border-transparent hover:bg-slate-50 text-slate-800"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveFolderKey(folder.id)}
                      className="flex-1 min-w-0 flex items-center justify-between gap-2 text-left text-xs font-semibold cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2 truncate">
                        {active ? (
                          <FolderOpen className="w-4 h-4 shrink-0" />
                        ) : (
                          <Folder className="w-4 h-4 shrink-0 text-amber-500" />
                        )}
                        <span className="truncate">{folder.name}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] shrink-0">
                        {folder.projects_count}
                      </span>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openCreateFolder(folder)}
                        title="Rename folder"
                        className="p-1 rounded hover:bg-white text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFolder(folder)}
                        title="Delete folder"
                        className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Unfiled */}
              <button
                type="button"
                onClick={() => setActiveFolderKey("UNFILED")}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  activeFolderKey === "UNFILED"
                    ? "bg-slate-100 text-slate-900 border border-slate-300"
                    : "hover:bg-slate-50 text-slate-500 border border-transparent"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Folder className="w-4 h-4 text-slate-400" />
                  <span>Unfiled / General</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px]">
                  {unfiledCount}
                </span>
              </button>
            </div>
          </aside>

          {/* RIGHT: PROJECTS INSIDE SELECTED FOLDER */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-[#6D28D9]" />
                  <span>
                    {activeFolderKey === "ALL"
                      ? "All Projects"
                      : activeFolderKey === "UNFILED"
                      ? "Unfiled / General Projects"
                      : activeFolderObj?.name || "Folder"}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeFolderObj?.description ||
                    `${visibleProjects.length} project(s) available here. Add new projects straight into this folder or connect them to interns.`}
                </p>
              </div>

              <button
                type="button"
                onClick={openAddProjectInActiveFolder}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {activeFolderObj
                    ? `Add Project in "${activeFolderObj.name}"`
                    : "Add New Project"}
                </span>
              </button>
            </div>

            {visibleProjects.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
                <FolderKanban className="w-8 h-8 text-slate-300 mx-auto" />
                <div className="text-sm font-bold text-slate-700">
                  No projects in this folder yet
                </div>
                <p className="text-xs text-slate-500">
                  Click the green button above to create a project inside{" "}
                  <strong>{activeFolderObj?.name || "this folder"}</strong>, or move an existing
                  project here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-4 hover:border-violet-300 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="px-2 py-0.5 rounded-md bg-violet-50 border border-violet-200 text-[#6D28D9] text-[10px] font-bold">
                              {proj.folder_name || "Unfiled"}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold capitalize">
                              {proj.difficulty_level || "beginner"}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900">{proj.name}</h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj)}
                          title="Delete project"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {proj.description && (
                        <p className="text-xs text-slate-600 line-clamp-2">{proj.description}</p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                        <span>
                          <strong>{proj.task_count ?? proj.daily_tasks?.length ?? 0}</strong> day
                          milestones
                        </span>
                        <span>&middot;</span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          <strong>{proj.assigned_count ?? 0}</strong> intern(s)
                        </span>
                        {(proj.pending_reviews ?? 0) > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                            {proj.pending_reviews} to review
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-2.5">
                      {/* Folder Selector / Move */}
                      <div className="flex items-center gap-2">
                        <label className="text-[11px] font-semibold text-slate-500 shrink-0">
                          Folder:
                        </label>
                        <select
                          value={proj.folder || ""}
                          disabled={busyKey === `move-${proj.id}`}
                          onChange={(e) => handleMoveProjectFolder(proj.id, e.target.value)}
                          className="flex-1 px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] bg-slate-50"
                        >
                          <option value="">Unfiled / General</option>
                          {folders.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setConnectProject(proj);
                            setConnectStartDate(
                              proj.start_date || new Date().toISOString().slice(0, 10)
                            );
                            setConnectDueDate("");
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Connect to Interns</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSubMode("tasks_locks")}
                          className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Days / Locks
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create / Rename Folder Modal */}
      {showFolderForm && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setShowFolderForm(false)}
        >
          <form
            onSubmit={handleSaveFolder}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {editingFolder ? "Rename Project Folder" : "Create Project Folder"}
              </h3>
              <button
                type="button"
                onClick={() => setShowFolderForm(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Folder Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Python Projects, Data Science, Web Dev"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Short description of projects inside this folder..."
                  value={folderDesc}
                  onChange={(e) => setFolderDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowFolderForm(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "save-folder"}
                className="px-5 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {editingFolder ? "Save Folder" : "Create Folder"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Project Inside Selected Folder Modal */}
      {showCreateProject && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setShowCreateProject(false)}
        >
          <form
            onSubmit={handleCreateProjectInFolder}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Add New Project Inside Folder
                </h3>
                <p className="text-xs text-slate-500">
                  Project is saved cleanly inside the selected folder.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateProject(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Target Folder
                </label>
                <select
                  value={projFolderId}
                  onChange={(e) => setProjFolderId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-slate-50 font-semibold"
                >
                  <option value="">Unfiled / General</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      Folder: {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sales Analytics Dashboard in Python"
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Difficulty
                </label>
                <select
                  value={projDifficulty}
                  onChange={(e) =>
                    setProjDifficulty(e.target.value as "beginner" | "intermediate" | "advanced")
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Duration (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  value={projDuration}
                  onChange={(e) => setProjDuration(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Default Start Date (Optional)
                </label>
                <input
                  type="date"
                  value={projStartDate}
                  onChange={(e) => setProjStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief overview of what interns will build..."
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Optional Daily Milestones (One per line: Day 01 | Task Title | Expected Output)
                </label>
                <textarea
                  rows={4}
                  placeholder={"01 | Setup Repo & Virtualenv | Initial project folder screenshot\n02 | Core Module Build | Working API / Script"}
                  value={projScheduleText}
                  onChange={(e) => setProjScheduleText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateProject(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "create-proj"}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {busyKey === "create-proj" && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Create Project</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Connect Project to Interns Modal (100+ Scale) */}
      {connectProject && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setConnectProject(null)}
        >
          <form
            onSubmit={handleConnectProject}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="text-[11px] font-bold text-[#6D28D9] uppercase">
                  Folder: {connectProject.folder_name || "Unfiled"}
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Connect &ldquo;{connectProject.name}&rdquo; to Interns
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConnectProject(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Start Date
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    value={connectStartDate}
                    onChange={(e) => setConnectStartDate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Due Date (Optional)
                </label>
                <input
                  type="date"
                  value={connectDueDate}
                  onChange={(e) => setConnectDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            <InternMultiPicker
              students={students}
              selectedIds={selectedInternIds}
              onChange={onSelectionChange}
              alreadyAssignedIds={(connectProject.assignments || []).map((a) => a.intern)}
              maxHeightClass="max-h-72"
              title="Select Interns or Whole Batch"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConnectProject(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "connect-proj" || selectedInternIds.length === 0}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer"
              >
                {busyKey === "connect-proj" && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Assign Project ({selectedInternIds.length})</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
