"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, Loader2, Plus, Trash2 } from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";

interface StepAdmin {
  id: string;
  chapter: string;
  title: string;
  order_index: number;
  points_reward: number;
  learning_objective: string;
  practical_instructions: string;
  step_by_step_guide: string[];
  code_snippets: Array<{ title: string; language: string; filename?: string; code: string }>;
  ide_instructions: string;
  expected_output: string;
  common_errors: Array<{ error: string; cause: string; fix: string }>;
}

interface ChapterAdmin {
  id: string;
  module: string;
  title: string;
  summary: string;
  order_index: number;
  steps: StepAdmin[];
}

interface ModuleAdmin {
  id: string;
  title: string;
  description: string;
  track: string;
  order_index: number;
  estimated_hours: number;
  chapters: ChapterAdmin[];
}

export function AdminCurriculumTab({ onChanged }: { onChanged: () => void }) {
  const [modules, setModules] = useState<ModuleAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  // Module form
  const [modTitle, setModTitle] = useState("");
  const [modDesc, setModDesc] = useState("");
  const [modTrack, setModTrack] = useState("Full-Stack Engineering");
  const [modHours, setModHours] = useState("6");

  // Chapter form
  const [chModuleId, setChModuleId] = useState("");
  const [chTitle, setChTitle] = useState("");
  const [chSummary, setChSummary] = useState("");

  // Step form
  const [stChapterId, setStChapterId] = useState("");
  const [stTitle, setStTitle] = useState("");
  const [stPoints, setStPoints] = useState("20");
  const [stObjective, setStObjective] = useState("");
  const [stInstructions, setStInstructions] = useState("");
  const [stGuideLines, setStGuideLines] = useState("");
  const [stCodeTitle, setStCodeTitle] = useState("Starter Implementation");
  const [stCodeLang, setStCodeLang] = useState("python");
  const [stCodeFile, setStCodeFile] = useState("app.py");
  const [stCodeBody, setStCodeBody] = useState("");
  const [stIdeInstr, setStIdeInstr] = useState("Open the project in VS Code or Antigravity and verify terminal output.");
  const [stExpectedOut, setStExpectedOut] = useState("");
  const [stErrorText, setStErrorText] = useState("");
  const [stErrorFix, setStErrorFix] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await internApiFetch<{ modules: ModuleAdmin[] }>("/admin/modules");
      setModules(res.modules);
      if (res.modules[0]) {
        setChModuleId((p) => p || res.modules[0].id);
        const firstCh = res.modules.flatMap((m) => m.chapters)[0];
        if (firstCh) setStChapterId((p) => p || firstCh.id);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    await internApiFetch("/admin/modules", {
      method: "POST",
      body: JSON.stringify({
        title: modTitle.trim(),
        description: modDesc.trim(),
        track: modTrack.trim(),
        estimated_hours: Number(modHours) || 4,
      }),
    });
    setModTitle("");
    setModDesc("");
    setMsg("Module created.");
    await load();
    onChanged();
  };

  const handleCreateChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chModuleId) return;
    setMsg(null);
    await internApiFetch("/admin/chapters", {
      method: "POST",
      body: JSON.stringify({
        module: chModuleId,
        title: chTitle.trim(),
        summary: chSummary.trim(),
      }),
    });
    setChTitle("");
    setChSummary("");
    setMsg("Chapter created.");
    await load();
    onChanged();
  };

  const handleCreateStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stChapterId) return;
    setMsg(null);
    const guide = stGuideLines
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const snippets = stCodeBody.trim()
      ? [
          {
            title: stCodeTitle.trim() || "Code Snippet",
            language: stCodeLang.trim() || "text",
            filename: stCodeFile.trim() || undefined,
            code: stCodeBody,
          },
        ]
      : [];
    const errors = stErrorText.trim()
      ? [
          {
            error: stErrorText.trim(),
            cause: "Environment or configuration mismatch",
            fix: stErrorFix.trim() || "Verify local environment and command syntax.",
          },
        ]
      : [];

    await internApiFetch("/admin/steps", {
      method: "POST",
      body: JSON.stringify({
        chapter: stChapterId,
        title: stTitle.trim(),
        points_reward: Number(stPoints) || 15,
        learning_objective: stObjective.trim(),
        practical_instructions: stInstructions.trim(),
        step_by_step_guide: guide,
        code_snippets: snippets,
        ide_instructions: stIdeInstr.trim(),
        expected_output: stExpectedOut.trim(),
        common_errors: errors,
      }),
    });
    setStTitle("");
    setStObjective("");
    setStInstructions("");
    setStGuideLines("");
    setStCodeBody("");
    setStExpectedOut("");
    setStErrorText("");
    setStErrorFix("");
    setMsg("Practical step added.");
    await load();
    onChanged();
  };

  const allChapters = modules.flatMap((m) =>
    m.chapters.map((c) => ({ id: c.id, label: `${m.title} → ${c.title}` }))
  );

  return (
    <div className="space-y-6">
      {msg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Module */}
        <form
          onSubmit={handleCreateModule}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#0F3D3E]" /> Create Module
          </h3>
          <input
            type="text"
            required
            placeholder="Module Title"
            value={modTitle}
            onChange={(e) => setModTitle(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <textarea
            rows={2}
            placeholder="Module Description"
            value={modDesc}
            onChange={(e) => setModDesc(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Track"
              value={modTrack}
              onChange={(e) => setModTrack(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
            <input
              type="number"
              min={1}
              placeholder="Estimated Hours"
              value={modHours}
              onChange={(e) => setModHours(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#0F3D3E] text-white text-xs font-semibold cursor-pointer"
          >
            Add Module
          </button>
        </form>

        {/* Create Chapter */}
        <form
          onSubmit={handleCreateChapter}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#0F3D3E]" /> Add Chapter to Module
          </h3>
          <select
            value={chModuleId}
            onChange={(e) => setChModuleId(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
          >
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Chapter Title"
            value={chTitle}
            onChange={(e) => setChTitle(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <textarea
            rows={2}
            placeholder="Chapter Summary"
            value={chSummary}
            onChange={(e) => setChSummary(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#0F3D3E] text-white text-xs font-semibold cursor-pointer"
          >
            Add Chapter
          </button>
        </form>
      </div>

      {/* Add Practical Step */}
      <form
        onSubmit={handleCreateStep}
        className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
      >
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#0F3D3E]" /> Add Practical Step to Chapter
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={stChapterId}
            onChange={(e) => setStChapterId(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
          >
            {allChapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Step Title"
            value={stTitle}
            onChange={(e) => setStTitle(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <input
            type="number"
            min={0}
            placeholder="Points Reward"
            value={stPoints}
            onChange={(e) => setStPoints(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea
            rows={3}
            required
            placeholder="Learning Objective..."
            value={stObjective}
            onChange={(e) => setStObjective(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <textarea
            rows={3}
            required
            placeholder="Practical Instructions..."
            value={stInstructions}
            onChange={(e) => setStInstructions(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea
            rows={3}
            placeholder="Step-by-Step Guide (one step per line)..."
            value={stGuideLines}
            onChange={(e) => setStGuideLines(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <textarea
            rows={3}
            placeholder="VS Code / Antigravity Instructions..."
            value={stIdeInstr}
            onChange={(e) => setStIdeInstr(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
          <p className="text-xs font-bold text-slate-700">Code Snippet (Optional)</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Snippet Title"
              value={stCodeTitle}
              onChange={(e) => setStCodeTitle(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
            />
            <input
              type="text"
              placeholder="Language (e.g. python, ts, bash)"
              value={stCodeLang}
              onChange={(e) => setStCodeLang(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
            />
            <input
              type="text"
              placeholder="Filename (e.g. main.py)"
              value={stCodeFile}
              onChange={(e) => setStCodeFile(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
            />
          </div>
          <textarea
            rows={4}
            placeholder="Paste code snippet here..."
            value={stCodeBody}
            onChange={(e) => setStCodeBody(e.target.value)}
            className="w-full px-3 py-2 text-xs font-mono rounded border border-slate-300 bg-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Expected Output"
            value={stExpectedOut}
            onChange={(e) => setStExpectedOut(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <input
            type="text"
            placeholder="Common Error (Optional)"
            value={stErrorText}
            onChange={(e) => setStErrorText(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <input
            type="text"
            placeholder="Error Fix (Optional)"
            value={stErrorFix}
            onChange={(e) => setStErrorFix(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#0F3D3E] hover:bg-[#134E4A] text-white text-xs font-semibold cursor-pointer"
        >
          Save Practical Step
        </button>
      </form>

      {/* Existing Curriculum Tree */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#0F3D3E]" />
          <h3 className="text-sm font-bold text-slate-900">
            Published Curriculum Structure ({modules.length} Modules)
          </h3>
        </div>
        {loading ? (
          <div className="p-6 text-xs text-slate-500 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading modules...
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {modules.map((m) => (
              <div key={m.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{m.title}</h4>
                    <p className="text-xs text-slate-500">
                      {m.track} · {m.estimated_hours}h · {m.chapters.length} chapters
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm(`Delete module '${m.title}'?`)) return;
                      await internApiFetch(`/admin/modules/${m.id}`, { method: "DELETE" });
                      await load();
                      onChanged();
                    }}
                    className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="pl-4 border-l-2 border-slate-200 space-y-3">
                  {m.chapters.map((ch) => (
                    <div key={ch.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                        <span>
                          Chapter {ch.order_index}: {ch.title}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm(`Delete chapter '${ch.title}'?`)) return;
                            await internApiFetch(`/admin/chapters/${ch.id}`, { method: "DELETE" });
                            await load();
                            onChanged();
                          }}
                          className="text-red-600 hover:underline text-[11px] cursor-pointer"
                        >
                          Delete Chapter
                        </button>
                      </div>
                      <div className="space-y-1 pl-3">
                        {ch.steps.map((st) => (
                          <div
                            key={st.id}
                            className="flex items-center justify-between px-3 py-1.5 rounded bg-slate-50 border border-slate-200 text-xs"
                          >
                            <span>
                              Step {st.order_index}: <strong>{st.title}</strong> (+{st.points_reward} pts)
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!confirm(`Delete step '${st.title}'?`)) return;
                                await internApiFetch(`/admin/steps/${st.id}`, { method: "DELETE" });
                                await load();
                                onChanged();
                              }}
                              className="text-red-600 hover:underline text-[11px] cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
