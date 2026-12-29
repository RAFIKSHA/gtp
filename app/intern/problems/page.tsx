"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckSquare,
  Code2,
  Loader2,
  ShieldCheck,
  Square,
  X,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { internApiFetch } from "@/lib/intern/api";
import type { StudentProblemProgressItem } from "@/types/internship";

function CodingProblemsContent() {
  const [problems, setProblems] = useState<StudentProblemProgressItem[]>([]);
  const [stats, setStats] = useState({ total: 0, self_solved: 0, admin_verified: 0 });
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "solved" | "verified">("all");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedProb, setSelectedProb] = useState<StudentProblemProgressItem | null>(null);
  const [solutionNotes, setSolutionNotes] = useState("");
  const [solutionUrl, setSolutionUrl] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await internApiFetch<{
        problems: StudentProblemProgressItem[];
        stats: { total: number; self_solved: number; admin_verified: number };
      }>("/student/coding-problems");
      setProblems(res.problems || []);
      setStats(res.stats || { total: 0, self_solved: 0, admin_verified: 0 });
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load coding problems.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (item: StudentProblemProgressItem, nextSolved: boolean, notes?: string, url?: string) => {
    setBusyId(item.id);
    try {
      const payload: Record<string, unknown> = { is_self_solved: nextSolved };
      if (notes !== undefined) payload.solution_notes = notes;
      if (url !== undefined) payload.solution_url = url;
      await internApiFetch(`/student/coding-problems/${item.id}/toggle-solved`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      await load();
      setSelectedProb(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setBusyId(null);
    }
  };

  const filtered = problems.filter((p) => {
    if (filterStatus === "pending") return !p.is_self_solved;
    if (filterStatus === "solved") return p.is_self_solved;
    if (filterStatus === "verified") return p.is_admin_verified;
    return true;
  });

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
        <span>Loading daily coding problems...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
            Problem Bank Assignments
          </div>
          <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Daily Coding Problems
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Solve assigned problems in your IDE and check them off. Admin reviews and verifies completed problems separately.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 shrink-0 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-slate-500 font-semibold">Assigned</div>
            <div className="text-lg font-bold text-slate-900">{stats.total}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-violet-50 border border-violet-200">
            <div className="text-[#6D28D9] font-semibold">Solved</div>
            <div className="text-lg font-bold text-[#6D28D9]">{stats.self_solved}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-emerald-700 font-semibold">Verified</div>
            <div className="text-lg font-bold text-emerald-700">{stats.admin_verified}</div>
          </div>
        </div>
      </section>

      <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap gap-1.5">
        {(["all", "pending", "solved", "verified"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
              filterStatus === st ? "bg-[#6D28D9] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">{errorMsg}</div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
          No coding problems match this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleToggle(item, !item.is_self_solved)}
                  className="mt-0.5 cursor-pointer"
                >
                  {item.is_self_solved ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400" />
                  )}
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {item.day_number && (
                      <span className="px-2 py-0.5 rounded bg-[#12131A] text-white font-intern-mono text-[10px] font-bold">
                        Day {String(item.day_number).padStart(2, "0")}
                      </span>
                    )}
                    <h2 className="text-sm font-bold text-slate-900">{item.problem_detail.title}</h2>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                      {item.problem_detail.language} · {item.problem_detail.topic}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-violet-50 text-[#6D28D9] text-[10px] font-semibold capitalize">
                      {item.problem_detail.difficulty_level}
                    </span>
                    {item.is_admin_verified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                        <ShieldCheck className="w-3 h-3" /> Admin Verified
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-1">{item.problem_detail.problem_statement}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedProb(item);
                  setSolutionNotes(item.solution_notes || "");
                  setSolutionUrl(item.solution_url || "");
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Open Problem</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedProb && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedProb.problem_detail.title}</h3>
                <p className="text-xs text-slate-500">
                  {selectedProb.problem_detail.language} · {selectedProb.problem_detail.topic} · +{selectedProb.problem_detail.points_reward} pts
                </p>
              </div>
              <button type="button" onClick={() => setSelectedProb(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 whitespace-pre-line">
              {selectedProb.problem_detail.problem_statement}
            </div>

            {(selectedProb.problem_detail.input_description || selectedProb.problem_detail.output_description) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <strong className="block mb-1">Input</strong>
                  {selectedProb.problem_detail.input_description || "—"}
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <strong className="block mb-1">Output</strong>
                  {selectedProb.problem_detail.output_description || "—"}
                </div>
              </div>
            )}

            {(selectedProb.problem_detail.sample_input || selectedProb.problem_detail.sample_output) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-intern-mono">
                <div className="p-3 rounded-xl bg-slate-900 text-slate-100">
                  <div className="text-slate-400 mb-1">Sample Input</div>
                  <pre className="whitespace-pre-wrap">{selectedProb.problem_detail.sample_input}</pre>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 text-slate-100">
                  <div className="text-slate-400 mb-1">Sample Output</div>
                  <pre className="whitespace-pre-wrap">{selectedProb.problem_detail.sample_output}</pre>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">Solution Notes / Approach</label>
              <textarea
                rows={2}
                value={solutionNotes}
                onChange={(e) => setSolutionNotes(e.target.value)}
                placeholder="Summarize time complexity or approach..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="url"
                value={solutionUrl}
                onChange={(e) => setSolutionUrl(e.target.value)}
                placeholder="Optional GitHub / Gist / Colab link"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleToggle(selectedProb, !selectedProb.is_self_solved, solutionNotes, solutionUrl)
                  }
                  disabled={busyId === selectedProb.id}
                  className="px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                >
                  {selectedProb.is_self_solved ? "Save Notes (Keep Solved)" : "Save & Mark as Solved"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InternCodingProblemsPage() {
  return (
    <InternShell requiredRole="student">
      {() => <CodingProblemsContent />}
    </InternShell>
  );
}
