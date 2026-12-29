"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileDown,
  Loader2,
  Terminal,
  Video,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { internApiFetch } from "@/lib/intern/api";
import type { LearningModuleItem } from "@/types/internship";

function MyLearningContent() {
  const [modules, setModules] = useState<LearningModuleItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await internApiFetch<{ modules: LearningModuleItem[] }>("/student/my-learning");
      const list = res.modules || [];
      setModules(list);
      setSelectedId((prev) => (prev && list.some((m) => m.id === prev) ? prev : list[0]?.id || null));
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load learning modules.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleOpenModule = async (mod: LearningModuleItem) => {
    setSelectedId(mod.id);
    if (!mod.progress?.is_opened) {
      try {
        await internApiFetch(`/student/my-learning/${mod.id}/open`, { method: "POST" });
        setModules((prev) =>
          prev.map((m) =>
            m.id === mod.id
              ? {
                  ...m,
                  progress: {
                    is_opened: true,
                    learning_completed: m.progress?.learning_completed ?? false,
                    practice_completed: m.progress?.practice_completed ?? false,
                    quiz_score: m.progress?.quiz_score ?? null,
                  },
                }
              : m
          )
        );
      } catch {
        // Non-blocking
      }
    }
  };

  const handleToggleComplete = async (mod: LearningModuleItem) => {
    const nextVal = !(mod.progress?.learning_completed ?? false);
    setBusyId(mod.id);
    try {
      await internApiFetch(`/student/my-learning/${mod.id}/complete`, {
        method: "POST",
        body: JSON.stringify({ learning_completed: nextVal }),
      });
      await load();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update learning progress.");
    } finally {
      setBusyId(null);
    }
  };

  const activeMod = modules.find((m) => m.id === selectedId) || null;

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
        <span>Loading your learning library...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
          Personalized Learning Path
        </div>
        <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
          My Learning Modules
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Study video lectures, code examples, notes, and launch connected hands-on modules in the Practice Lab.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">{errorMsg}</div>
      )}

      {modules.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
          No learning modules assigned yet. Your administrator will assign modules to your schedule soon.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Module Rail */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-2 max-h-[75vh] overflow-y-auto">
            {modules.map((m) => {
              const selected = m.id === activeMod?.id;
              const completed = Boolean(m.progress?.learning_completed);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleOpenModule(m)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    selected
                      ? "bg-[#6D28D9] border-[#6D28D9] text-white"
                      : "bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className={selected ? "text-violet-100" : "text-slate-500"}>
                      {m.stack_name}
                      {m.day_number ? ` · Day ${String(m.day_number).padStart(2, "0")}` : ""}
                    </span>
                    {completed && (
                      <CheckCircle2 className={`w-4 h-4 ${selected ? "text-white" : "text-emerald-600"}`} />
                    )}
                  </div>
                  <div className="text-xs font-bold mt-1">{m.title}</div>
                </button>
              );
            })}
          </aside>

          {/* Right Module Content Viewer */}
          <div className="lg:col-span-8">
            {activeMod && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span className="px-2 py-0.5 rounded bg-violet-50 text-[#6D28D9]">{activeMod.stack_name}</span>
                      {activeMod.category_name && (
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">{activeMod.category_name}</span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 capitalize">
                        {activeMod.difficulty_level} · {activeMod.estimated_minutes} min
                      </span>
                    </div>
                    <h2 className="font-intern-serif text-xl sm:text-2xl font-bold text-slate-900 mt-1.5">
                      {activeMod.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(activeMod)}
                      disabled={busyId === activeMod.id}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        activeMod.progress?.learning_completed
                          ? "bg-emerald-600 border-emerald-600 text-white"
                          : "bg-white border-slate-300 text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {activeMod.progress?.learning_completed ? "Learning Completed" : "Mark as Completed"}
                      </span>
                    </button>

                    {activeMod.linked_practice_module && (
                      <Link
                        href={`/intern/practice?module=${activeMod.linked_practice_module}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold"
                      >
                        <Terminal className="w-3.5 h-3.5" />
                        <span>Open Practice Module</span>
                      </Link>
                    )}
                  </div>
                </div>

                {activeMod.description && <p className="text-xs sm:text-sm text-slate-700">{activeMod.description}</p>}

                {activeMod.learning_objectives && activeMod.learning_objectives.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Learning Objectives</div>
                    <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                      {activeMod.learning_objectives.map((obj, idx) => (
                        <li key={idx}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeMod.video_url && (
                  <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <Video className="w-4 h-4 text-[#1E56E8]" />
                      <span>Video Lecture Attached</span>
                    </div>
                    <a
                      href={activeMod.video_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E56E8] text-white text-xs font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Watch Lecture
                    </a>
                  </div>
                )}

                {activeMod.text_explanation && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Detailed Explanation</div>
                    <div className="p-4 rounded-xl bg-[#FAF9F7] border border-slate-200 text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                      {activeMod.text_explanation}
                    </div>
                  </div>
                )}

                {activeMod.code_examples && activeMod.code_examples.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Code Examples</div>
                    {activeMod.code_examples.map((ex, i) => (
                      <pre key={i} className="p-4 rounded-xl bg-[#12131A] text-slate-100 text-xs font-intern-mono overflow-x-auto">
                        {ex.code}
                      </pre>
                    ))}
                  </div>
                )}

                {activeMod.notes && (
                  <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 text-xs text-slate-800 whitespace-pre-line">
                    <strong className="block text-slate-900 mb-1">Study Notes</strong>
                    {activeMod.notes}
                  </div>
                )}

                {activeMod.downloadable_resources && activeMod.downloadable_resources.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {activeMod.downloadable_resources.map((res, idx) => (
                      <a
                        key={idx}
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800"
                      >
                        <FileDown className="w-3.5 h-3.5 text-[#6D28D9]" />
                        <span>{res.title || "Download Resource"}</span>
                      </a>
                    ))}
                  </div>
                )}

                {activeMod.coding_exercises && activeMod.coding_exercises.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Coding Exercises</div>
                    {activeMod.coding_exercises.map((ce, idx) => (
                      <div key={idx} className="text-xs text-slate-800">
                        <BookOpen className="w-3.5 h-3.5 inline mr-1.5 text-[#6D28D9]" />
                        {ce.prompt}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function InternMyLearningPage() {
  return (
    <InternShell requiredRole="student">
      {() => <MyLearningContent />}
    </InternShell>
  );
}
