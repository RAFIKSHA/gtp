"use client";

import React, { useEffect, useState } from "react";
import { Award, Loader2, Trophy } from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { internApiFetch } from "@/lib/intern/api";
import type { LeaderboardEntry, PointsTransactionItem } from "@/types/internship";

type Period = "overall" | "weekly" | "monthly";

function LeaderboardContent() {
  const [period, setPeriod] = useState<Period>("overall");
  const [board, setBoard] = useState<LeaderboardEntry[]>([]);
  const [transactions, setTransactions] = useState<PointsTransactionItem[]>([]);
  const [myId, setMyId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    internApiFetch<{
      period: Period;
      leaderboard: LeaderboardEntry[];
      my_transactions: PointsTransactionItem[];
      my_intern_id: string;
    }>(`/leaderboard?period=${period}`)
      .then((res) => {
        if (!cancelled) {
          setBoard(res.leaderboard);
          setTransactions(res.my_transactions);
          setMyId(res.my_intern_id);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F3D3E]">
            <Trophy className="w-4 h-4" />
            <span>Performance Rankings</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Internship Leaderboard
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            Rankings are calculated directly from verified administrator points transactions.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
          {(["overall", "weekly", "monthly"] as Period[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${
                period === p
                  ? "bg-[#0F3D3E] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-[#0F3D3E]" />
          <span>Calculating rankings...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rankings Table */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-bold text-slate-900 capitalize">
                {period} Standings ({board.length} Interns)
              </h2>
            </div>

            {board.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">No active intern students yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-4 py-3">Rank</th>
                      <th className="px-4 py-3">Intern</th>
                      <th className="px-4 py-3">Track / Batch</th>
                      <th className="px-4 py-3 text-right">Approved Steps</th>
                      <th className="px-4 py-3 text-right">{period} Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {board.map((row) => {
                      const isMe = row.intern_id === myId;
                      return (
                        <tr
                          key={row.intern_id}
                          className={isMe ? "bg-teal-50/70 font-semibold" : "hover:bg-slate-50"}
                        >
                          <td className="px-4 py-3 font-bold text-slate-900">
                            #{row.rank}
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-slate-900 font-semibold">
                              {row.full_name} {isMe && <span className="text-[#0F3D3E]">(You)</span>}
                            </div>
                            <div className="text-[11px] text-slate-500">@{row.username}</div>
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {row.track} · {row.batch}
                          </td>
                          <td className="px-4 py-3 text-right text-slate-700">
                            {row.approved_steps}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-[#0F3D3E]">
                            {row.points} pts
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Personal Points History */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden h-fit">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#0F3D3E]" />
              <h2 className="text-sm font-bold text-slate-900">My Points History</h2>
            </div>

            {transactions.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">
                No points transactions recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
                {transactions.map((tx) => (
                  <div key={tx.id} className="p-4 flex items-start justify-between gap-3 text-xs">
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-semibold text-slate-900">{tx.reason}</p>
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
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function InternLeaderboardPage() {
  return (
    <InternShell requiredRole="student">
      {() => <LeaderboardContent />}
    </InternShell>
  );
}
