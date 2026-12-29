"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Eye,
  KeyRound,
  Loader2,
  Plus,
  Trash2,
  UserCheck,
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

interface AdminStudentsTabProps {
  onChanged: () => void;
  onOpenWorkspace?: (studentId: string) => void;
  onPreviewIntern?: (studentId: string) => void;
}

export function AdminStudentsTab({
  onChanged,
  onOpenWorkspace,
  onPreviewIntern,
}: AdminStudentsTabProps) {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Create form
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [track, setTrack] = useState("Full-Stack Engineering");
  const [batch, setBatch] = useState("Batch 2026");
  const [creating, setCreating] = useState(false);

  // Password reset & progress drilldown
  const [resetTarget, setResetTarget] = useState<StudentRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [progressData, setProgressData] = useState<any>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await internApiFetch<{ students: StudentRow[] }>("/admin/students");
      setStudents(res.students);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load students.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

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
      await load();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create student account.");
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
    if (!confirm(`Delete intern account @${st.username} and all their submissions?`)) {
      return;
    }
    try {
      await internApiFetch(`/admin/students/${st.id}`, { method: "DELETE" });
      await load();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete student.");
    }
  };

  const openProgress = async (st: StudentRow) => {
    try {
      const res = await internApiFetch(`/admin/students/${st.id}/progress`);
      setProgressData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load student progress.");
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {success}
        </div>
      )}

      {/* Create Intern Account Form */}
      <form
        onSubmit={handleCreateStudent}
        className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Plus className="w-4 h-4 text-[#6D28D9]" />
          <span>Provision New Intern Student Account</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <input
            type="text"
            required
            placeholder="Username (e.g. aarav_intern)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <input
            type="text"
            required
            minLength={6}
            placeholder="Initial Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <input
            type="text"
            placeholder="Track (e.g. Full-Stack Engineering)"
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <input
            type="text"
            placeholder="Batch (e.g. Batch 2026)"
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
        >
          {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          <span>Create Student Account</span>
        </button>
      </form>

      {/* Students Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Enrolled Interns & Credentials ({students.length})
          </h3>
        </div>

        {loading ? (
          <div className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#6D28D9]" />
            <span>Loading students...</span>
          </div>
        ) : students.length === 0 ? (
          <div className="p-6 text-xs text-slate-500">
            No intern student accounts yet. Use the form above to create credentials.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Track / Batch</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Points / Rank</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{st.full_name}</div>
                      <div className="text-[11px] text-slate-500">
                        @{st.username} · {st.email}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{st.track}</div>
                      <div className="text-[11px] text-slate-400">{st.batch}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">
                        {st.completed_steps}/{st.total_steps} steps ({st.progress_percentage}%)
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Tasks approved: {st.completed_tasks} · Pending: {st.pending_submissions}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#6D28D9]">{st.total_points} pts</div>
                      <div className="text-[11px] text-slate-500">
                        Rank: {st.rank ? `#${st.rank}` : "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          st.is_active
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {st.is_active ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {onPreviewIntern && (
                          <button
                            type="button"
                            onClick={() => onPreviewIntern(st.id)}
                            title="Live Side Preview as this Intern"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>
                        )}
                        {onOpenWorkspace && (
                          <button
                            type="button"
                            onClick={() => onOpenWorkspace(st.id)}
                            className="px-2.5 py-1 rounded-lg bg-[#6D28D9] text-white text-[11px] font-semibold hover:bg-[#5B21B6] cursor-pointer"
                          >
                            Workspace
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openProgress(st)}
                          title="View Progress & Performance"
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                        >
                          <BarChart3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(st);
                            setNewPassword("");
                          }}
                          title="Reset Password"
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(st)}
                          title={st.is_active ? "Disable Account" : "Activate Account"}
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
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
                          className="p-1.5 rounded border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Password Reset Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleResetPassword}
            className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Reset Password for @{resetTarget.username}
              </h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1 text-slate-500 hover:text-slate-800"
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
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Student Progress Modal */}
      {progressData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {progressData.student.full_name} — Performance Report
                </h3>
                <p className="text-xs text-slate-500">
                  @{progressData.student.username} · {progressData.student.total_points} pts · Rank #{progressData.rank || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProgressData(null)}
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-slate-600">Module Completion</h4>
              {progressData.modules.map((m: any) => (
                <div key={m.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>{m.title}</span>
                    <span>
                      {m.completed_steps}/{m.total_steps} ({m.progress_percentage}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-slate-600">
                Recent Step Submissions ({progressData.step_submissions.length})
              </h4>
              {progressData.step_submissions.slice(0, 6).map((s: any) => (
                <div key={s.id} className="p-2.5 rounded border border-slate-200 text-xs flex justify-between">
                  <span>{s.step_title}</span>
                  <span className="font-semibold capitalize">{s.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
