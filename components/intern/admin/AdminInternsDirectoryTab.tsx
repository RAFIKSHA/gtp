"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Eye,
  FolderKanban,
  KeyRound,
  Loader2,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
  UserX,
  X,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type { InternUser } from "@/types/internship";

interface StudentRow extends InternUser {
  rank: number | null;
  completed_steps: number;
  total_steps: number;
  progress_percentage: number;
  completed_tasks: number;
  pending_submissions: number;
}

interface AdminInternsDirectoryTabProps {
  selectedInternIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onChanged: () => void;
  onConnectCourseForSelected: () => void;
  onConnectProjectForSelected: () => void;
  onOpenInternRecord: (studentId: string) => void;
  onOpenWorkspace?: (studentId: string) => void;
  onPreviewIntern?: (studentId: string) => void;
}

export function AdminInternsDirectoryTab({
  selectedInternIds,
  onSelectionChange,
  onChanged,
  onConnectCourseForSelected,
  onConnectProjectForSelected,
  onOpenInternRecord,
  onOpenWorkspace,
  onPreviewIntern,
}: AdminInternsDirectoryTabProps) {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // 100+ Intern Search, Filter & Pagination State
  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("ALL");
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "disabled">("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Create form modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [track, setTrack] = useState("Full-Stack Engineering");
  const [batch, setBatch] = useState("Batch 2026");
  const [creating, setCreating] = useState(false);

  // Password reset modal
  const [resetTarget, setResetTarget] = useState<StudentRow | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await internApiFetch<{ students: StudentRow[] }>("/admin/students");
      setStudents(res.students || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load interns.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const batches = useMemo(
    () => Array.from(new Set(students.map((s) => s.batch).filter(Boolean))).sort(),
    [students]
  );
  const tracks = useMemo(
    () => Array.from(new Set(students.map((s) => s.track).filter(Boolean))).sort(),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((st) => {
      if (batchFilter !== "ALL" && st.batch !== batchFilter) return false;
      if (trackFilter !== "ALL" && st.track !== trackFilter) return false;
      if (statusFilter === "active" && !st.is_active) return false;
      if (statusFilter === "disabled" && st.is_active) return false;
      if (!q) return true;
      return (
        st.full_name.toLowerCase().includes(q) ||
        st.username.toLowerCase().includes(q) ||
        st.email.toLowerCase().includes(q) ||
        st.batch.toLowerCase().includes(q) ||
        st.track.toLowerCase().includes(q)
      );
    });
  }, [students, search, batchFilter, trackFilter, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, batchFilter, trackFilter, statusFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedStudents = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, safePage, pageSize]);

  const selectedSet = useMemo(() => new Set(selectedInternIds), [selectedInternIds]);
  const allPageSelected =
    pagedStudents.length > 0 && pagedStudents.every((st) => selectedSet.has(st.id));

  const togglePageSelection = () => {
    const next = new Set(selectedInternIds);
    if (allPageSelected) {
      pagedStudents.forEach((st) => next.delete(st.id));
    } else {
      pagedStudents.forEach((st) => next.add(st.id));
    }
    onSelectionChange(Array.from(next));
  };

  const selectAllFiltered = () => {
    const next = new Set(selectedInternIds);
    filteredStudents.forEach((st) => next.add(st.id));
    onSelectionChange(Array.from(next));
  };

  const toggleRow = (id: string) => {
    if (selectedSet.has(id)) {
      onSelectionChange(selectedInternIds.filter((x) => x !== id));
    } else {
      onSelectionChange([...selectedInternIds, id]);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    setSuccess(null);
    try {
      await internApiFetch("/admin/students", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          username: username.trim(),
          email: email.trim(),
          password,
          track: track.trim(),
          batch: batch.trim(),
        }),
      });
      setSuccess(`Created intern account for ${fullName.trim()} (@${username.trim()}).`);
      setFullName("");
      setUsername("");
      setEmail("");
      setPassword("");
      setShowCreateModal(false);
      await load();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create intern account.");
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (st: StudentRow) => {
    try {
      await internApiFetch(`/admin/students/${st.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !st.is_active }),
      });
      await load();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update account status.");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || newPassword.length < 6) return;
    try {
      await internApiFetch(`/admin/students/${resetTarget.id}`, {
        method: "PATCH",
        body: JSON.stringify({ new_password: newPassword }),
      });
      setSuccess(`Password updated for @${resetTarget.username}.`);
      setResetTarget(null);
      setNewPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset password.");
    }
  };

  const handleDeleteStudent = async (st: StudentRow) => {
    if (!confirm(`Delete intern account @${st.username} and all their submissions?`)) return;
    try {
      await internApiFetch(`/admin/students/${st.id}`, { method: "DELETE" });
      onSelectionChange(selectedInternIds.filter((x) => x !== st.id));
      await load();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete intern.");
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {success}
        </div>
      )}

      {/* Top Filter & Batch Directory Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#6D28D9]" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Intern Directory ({filteredStudents.length} of {students.length})
              </h2>
              <p className="text-xs text-slate-500">
                Filter by batch or track, multi-select interns, and connect courses or projects in 1 click.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Intern</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="sm:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 100+ interns by name, @id, email..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500/30"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="ALL">All Batches ({batches.length})</option>
              {batches.map((b) => (
                <option key={b} value={b}>
                  Batch: {b}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="ALL">All Tracks ({tracks.length})</option>
              {tracks.map((t) => (
                <option key={t} value={t}>
                  Track: {t}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "disabled")}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="disabled">Disabled Only</option>
            </select>
          </div>
        </div>

        {/* Quick Batch Selection Chips + Select All Matching */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {batches.length > 0 && <span className="text-[11px] font-semibold text-slate-500">Quick Select Batch:</span>}
            {batches.map((b) => {
              const bIds = students.filter((s) => s.batch === b).map((s) => s.id);
              const allPicked = bIds.length > 0 && bIds.every((id) => selectedSet.has(id));
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    const next = new Set(selectedInternIds);
                    if (allPicked) {
                      bIds.forEach((id) => next.delete(id));
                    } else {
                      bIds.forEach((id) => next.add(id));
                    }
                    onSelectionChange(Array.from(next));
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                    allPicked
                      ? "bg-[#6D28D9] text-white border-[#6D28D9]"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:border-violet-300"
                  }`}
                >
                  {b} ({bIds.length})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={selectAllFiltered}
              disabled={filteredStudents.length === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer disabled:opacity-45"
            >
              <CheckSquare className="w-3.5 h-3.5 text-[#6D28D9]" />
              <span>Select All Matching ({filteredStudents.length})</span>
            </button>
            {selectedInternIds.length > 0 && (
              <button
                type="button"
                onClick={() => onSelectionChange([])}
                className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                Clear ({selectedInternIds.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bulk Action Bar when >= 1 intern selected */}
      {selectedInternIds.length > 0 && (
        <div className="bg-[#12131A] text-white rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="text-xs font-semibold">
            <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-bold mr-2">
              {selectedInternIds.length}
            </span>
            intern(s) selected for bulk action
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onConnectCourseForSelected}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-xs font-semibold cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Connect Course / Subject</span>
            </button>
            <button
              type="button"
              onClick={onConnectProjectForSelected}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold cursor-pointer"
            >
              <FolderKanban className="w-3.5 h-3.5" />
              <span>Connect Folder Project</span>
            </button>
            {selectedInternIds.length === 1 && (
              <button
                type="button"
                onClick={() => onOpenInternRecord(selectedInternIds[0])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>View Weekly/Monthly Record</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Scalable Directory Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
            <span>Loading intern directory...</span>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No interns match the current search/filter.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                  <tr>
                    <th className="px-3 py-3 w-10">
                      <input
                        type="checkbox"
                        checked={allPageSelected}
                        onChange={togglePageSelection}
                        aria-label="Select all on page"
                        className="rounded border-slate-300"
                      />
                    </th>
                    <th className="px-3 py-3">Intern</th>
                    <th className="px-3 py-3">Batch &amp; Track</th>
                    <th className="px-3 py-3">Progress</th>
                    <th className="px-3 py-3">Points</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Records &amp; Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pagedStudents.map((st) => {
                    const checked = selectedSet.has(st.id);
                    return (
                      <tr
                        key={st.id}
                        className={checked ? "bg-violet-50/50" : "hover:bg-slate-50/70"}
                      >
                        <td className="px-3 py-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRow(st.id)}
                            aria-label={`Select ${st.full_name}`}
                            className="rounded border-slate-300"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-slate-900">{st.full_name}</div>
                          <div className="text-[11px] text-slate-500">
                            @{st.username} · {st.email}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-slate-700">{st.batch || "—"}</div>
                          <div className="text-[11px] text-slate-500">{st.track || "—"}</div>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-slate-800">
                            {st.progress_percentage}% ({st.completed_steps}/{st.total_steps})
                          </div>
                          {st.pending_submissions > 0 && (
                            <div className="text-[11px] text-amber-700 font-semibold">
                              {st.pending_submissions} pending review
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="font-bold text-[#6D28D9]">{st.total_points} pts</span>
                          {st.rank && (
                            <div className="text-[11px] text-slate-400">Rank #{st.rank}</div>
                          )}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                              st.is_active
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            {st.is_active ? "Active" : "Disabled"}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenInternRecord(st.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-[11px] font-semibold cursor-pointer"
                              title="View Weekly & Monthly Dated Records"
                            >
                              <Calendar className="w-3 h-3" />
                              <span>Records</span>
                            </button>
                            {onPreviewIntern && (
                              <button
                                type="button"
                                onClick={() => onPreviewIntern(st.id)}
                                title="Side Intern Preview"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Live</span>
                              </button>
                            )}
                            {onOpenWorkspace && (
                              <button
                                type="button"
                                onClick={() => onOpenWorkspace(st.id)}
                                title="Open Day Planner Override"
                                className="px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold cursor-pointer"
                              >
                                Planner
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setResetTarget(st);
                                setNewPassword("");
                              }}
                              title="Reset Password"
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(st)}
                              title={st.is_active ? "Disable Account" : "Activate Account"}
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                            >
                              {st.is_active ? (
                                <UserX className="w-3.5 h-3.5 text-amber-600" />
                              ) : (
                                <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteStudent(st)}
                              title="Delete Account"
                              className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span>
                  Showing {(safePage - 1) * pageSize + 1}–
                  {Math.min(safePage * pageSize, filteredStudents.length)} of{" "}
                  <strong>{filteredStudents.length}</strong> interns
                </span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                >
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                  <option value={100}>100 / page</option>
                </select>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-45 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 font-semibold">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-45 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add Intern Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <form
            onSubmit={handleCreateStudent}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">Add New Intern Account</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder="Username (e.g. aarav_intern)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
              <input
                type="text"
                required
                minLength={6}
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
              <input
                type="text"
                placeholder="Track (e.g. Data Science)"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
              <input
                type="text"
                placeholder="Batch (e.g. Batch Jan 2027)"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Create Account</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Password Reset Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setResetTarget(null)}
        >
          <form
            onSubmit={handleResetPassword}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Reset Password for @{resetTarget.username}
              </h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              minLength={6}
              placeholder="Enter new password (min 6 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
