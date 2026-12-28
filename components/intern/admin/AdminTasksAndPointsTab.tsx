"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Award, CheckSquare, Loader2, Plus, Trash2, Trophy } from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type {
  InternUser,
  LeaderboardEntry,
  PointsTransactionItem,
} from "@/types/internship";

interface AdminTaskRecord {
  id: string;
  title: string;
  instructions: string;
  due_date: string | null;
  points_reward: number;
  assign_to_all: boolean;
  assigned_intern_ids: string[];
  assigned_count: number;
  submission_count: number;
  is_active: boolean;
}

export function AdminTasksAndPointsTab({ onChanged }: { onChanged: () => void }) {
  const [tasks, setTasks] = useState<AdminTaskRecord[]>([]);
  const [students, setStudents] = useState<InternUser[]>([]);
  const [period, setPeriod] = useState<"overall" | "weekly" | "monthly">("overall");
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [transactions, setTransactions] = useState<PointsTransactionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  // Task form
  const [taskTitle, setTaskTitle] = useState("");
  const [taskInstructions, setTaskInstructions] = useState("");
  const [taskDue, setTaskDue] = useState("");
  const [taskPoints, setTaskPoints] = useState("20");
  const [assignAll, setAssignAll] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Points adjustment form
  const [ptsInternId, setPtsInternId] = useState("");
  const [ptsAmount, setPtsAmount] = useState("10");
  const [ptsReason, setPtsReason] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [tasksRes, studentsRes, pointsRes] = await Promise.all([
        internApiFetch<{ tasks: AdminTaskRecord[] }>("/admin/tasks"),
        internApiFetch<{ students: InternUser[] }>("/admin/students"),
        internApiFetch<{
          leaderboard: LeaderboardEntry[];
          transactions: PointsTransactionItem[];
        }>(`/admin/points?period=${period}`),
      ]);
      setTasks(tasksRes.tasks);
      setStudents(studentsRes.students);
      setLeaderboard(pointsRes.leaderboard);
      setTransactions(pointsRes.transactions);
      if (studentsRes.students[0]) {
        setPtsInternId((p) => p || studentsRes.students[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    await internApiFetch("/admin/tasks", {
      method: "POST",
      body: JSON.stringify({
        title: taskTitle.trim(),
        instructions: taskInstructions.trim(),
        due_date: taskDue || null,
        points_reward: Number(taskPoints) || 20,
        assign_to_all: assignAll,
        assigned_intern_ids: assignAll ? [] : selectedIds,
      }),
    });
    setTaskTitle("");
    setTaskInstructions("");
    setTaskDue("");
    setSelectedIds([]);
    setMsg("Daily task assigned.");
    await loadAll();
    onChanged();
  };

  const handlePointsAdjust = async (e: React.FormEvent, multiplier: 1 | -1) => {
    e.preventDefault();
    if (!ptsInternId || !ptsReason.trim()) return;
    setMsg(null);
    const amount = Math.abs(Number(ptsAmount) || 0) * multiplier;
    if (amount === 0) return;

    await internApiFetch("/admin/points", {
      method: "POST",
      body: JSON.stringify({
        intern_id: ptsInternId,
        amount,
        reason: ptsReason.trim(),
      }),
    });
    setPtsReason("");
    setMsg(`Points transaction recorded (${amount > 0 ? `+${amount}` : amount} pts).`);
    await loadAll();
    onChanged();
  };

  const toggleSelectIntern = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  if (loading) {
    return (
      <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-600">
        <Loader2 className="w-4 h-4 animate-spin text-[#0F3D3E]" />
        <span>Loading tasks & leaderboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {msg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assign Daily Task */}
        <form
          onSubmit={handleCreateTask}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-[#0F3D3E]" /> Assign Daily Task
          </h3>
          <input
            type="text"
            required
            placeholder="Task Title"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <textarea
            rows={3}
            required
            placeholder="Task instructions & verification expectations..."
            value={taskInstructions}
            onChange={(e) => setTaskInstructions(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={taskDue}
              onChange={(e) => setTaskDue(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
            <input
              type="number"
              min={0}
              placeholder="Points Reward"
              value={taskPoints}
              onChange={(e) => setTaskPoints(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={assignAll}
              onChange={(e) => setAssignAll(e.target.checked)}
            />
            <span>Assign to all active interns</span>
          </label>

          {!assignAll && (
            <div className="max-h-36 overflow-y-auto p-2.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
              {students.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(s.id)}
                    onChange={() => toggleSelectIntern(s.id)}
                  />
                  <span>
                    {s.full_name} (@{s.username})
                  </span>
                </label>
              ))}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F3D3E] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Assign Daily Task
          </button>
        </form>

        {/* Award / Deduct Points */}
        <form
          onSubmit={(e) => handlePointsAdjust(e, 1)}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-[#0F3D3E]" /> Award or Deduct Intern Points
          </h3>
          <select
            value={ptsInternId}
            onChange={(e) => setPtsInternId(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name} (@{s.username}) — {s.total_points} pts
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            required
            placeholder="Points amount (e.g. 25)"
            value={ptsAmount}
            onChange={(e) => setPtsAmount(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <input
            type="text"
            required
            placeholder="Reason (e.g. Clean PR review / Missed standup)"
            value={ptsReason}
            onChange={(e) => setPtsReason(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              + Award Points
            </button>
            <button
              type="button"
              onClick={(e) => handlePointsAdjust(e, -1)}
              className="flex-1 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
            >
              - Deduct Points
            </button>
          </div>
        </form>
      </div>

      {/* Active Daily Tasks List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">
            Daily Tasks ({tasks.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {tasks.map((t) => (
            <div key={t.id} className="p-4 flex items-start justify-between gap-4 text-xs">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">{t.title}</p>
                <p className="text-slate-600 whitespace-pre-line">{t.instructions}</p>
                <p className="text-[11px] text-slate-500">
                  +{t.points_reward} pts · {t.assign_to_all ? "All Interns" : `${t.assigned_count} Selected`} · Submissions: {t.submission_count}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!confirm(`Delete task '${t.title}'?`)) return;
                  await internApiFetch(`/admin/tasks/${t.id}`, { method: "DELETE" });
                  await loadAll();
                  onChanged();
                }}
                className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Leaderboard & Transaction Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-600" /> Leaderboard
            </h3>
            <div className="inline-flex rounded border border-slate-200 bg-slate-100 p-0.5">
              {(["overall", "weekly", "monthly"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold capitalize cursor-pointer ${
                    period === p ? "bg-[#0F3D3E] text-white" : "text-slate-600"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {leaderboard.map((row) => (
              <div key={row.intern_id} className="px-5 py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900 mr-2">#{row.rank}</span>
                  <span className="font-semibold text-slate-800">{row.full_name}</span>
                  <span className="text-slate-400 ml-1.5">(@{row.username})</span>
                </div>
                <span className="font-bold text-[#0F3D3E]">{row.points} pts</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              Points Transaction History ({transactions.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {transactions.map((tx) => (
              <div key={tx.id} className="px-5 py-3 flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-slate-900">
                    {tx.intern_name} — {tx.reason}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    By {tx.awarded_by_name} · {new Date(tx.created_at).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`font-bold shrink-0 ${
                    tx.amount >= 0 ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
