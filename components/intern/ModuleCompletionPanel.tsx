"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Code2,
  HelpCircle,
  Loader2,
  Trophy,
} from "lucide-react";
import { PythonPracticeLab } from "@/components/intern/PythonPracticeLab";
import { internApiFetch } from "@/lib/intern/api";
import type { InternChapterItem } from "@/types/internship";

interface ModuleCompletionPanelProps {
  chapter: InternChapterItem;
  onContinueNextModule?: () => void;
  onSaved?: () => void;
}

export function ModuleCompletionPanel({
  chapter,
  onContinueNextModule,
  onSaved,
}: ModuleCompletionPanelProps) {
  const assessment = chapter.assessment_data || {};
  const mcqs = assessment.mcqs || [];
  const challenges = assessment.coding_challenges || [];
  const saved = chapter.assessment_attempt;

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(
    saved?.quiz_answers || {}
  );
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(
    Boolean(saved && Object.keys(saved.quiz_answers || {}).length > 0)
  );
  const [passedChallenges, setPassedChallenges] = useState<string[]>(
    saved?.passed_challenges || []
  );
  const [activeChallengeIdx, setActiveChallengeIdx] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  const completedStepsCount = chapter.steps.filter((s) => s.is_completed).length;

  const computedScore = mcqs.reduce((acc, q, idx) => {
    return quizAnswers[String(idx)] === q.correct_index ? acc + 1 : acc;
  }, 0);

  const persistProgress = async (
    nextAnswers: Record<string, number>,
    nextPassed: string[]
  ) => {
    setSaving(true);
    try {
      await internApiFetch(`/student/chapters/${chapter.id}/assessment`, {
        method: "POST",
        body: JSON.stringify({
          quiz_answers: nextAnswers,
          passed_challenges: nextPassed,
        }),
      });
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitQuiz = async () => {
    setQuizSubmitted(true);
    await persistProgress(quizAnswers, passedChallenges);
  };

  const handleChallengePassed = async (challengeId: string) => {
    if (passedChallenges.includes(challengeId)) return;
    const next = [...passedChallenges, challengeId];
    setPassedChallenges(next);
    await persistProgress(quizAnswers, next);
  };

  const currentChallenge = challenges[activeChallengeIdx] || null;

  return (
    <div className="space-y-6">
      {/* Completion Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            <Trophy className="w-4 h-4" />
            <span>{assessment.title || `${chapter.title} — Completion & Lab`}</span>
          </div>
          {saving && (
            <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving progress...
            </span>
          )}
        </div>

        <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-zinc-900">
          {chapter.title} — Knowledge Check & Coding Practice
        </h1>

        {/* 6 Learning Steps Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
          {chapter.steps.map((st) => (
            <div
              key={st.id}
              className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 ${
                st.is_completed
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  st.is_completed ? "text-emerald-600" : "text-slate-400"
                }`}
              />
              <span className="truncate">
                Step {st.order_index}: {st.title}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-700">
            <span>
              Learning Steps: <strong>{completedStepsCount}/{chapter.steps.length}</strong>
            </span>
            <span>
              Quiz Score:{" "}
              <strong>
                {quizSubmitted ? `${computedScore}/${mcqs.length}` : "Not submitted"}
              </strong>
            </span>
            <span>
              Coding Challenges:{" "}
              <strong>
                {passedChallenges.length}/{challenges.length} passed
              </strong>
            </span>
          </div>

          {onContinueNextModule && (
            <button
              type="button"
              onClick={onContinueNextModule}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
            >
              <span>{assessment.next_module_title || "Continue to Next Module"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 10 MCQs Knowledge Check */}
      {mcqs.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#7C3AED]" />
              <h2 className="text-base font-bold text-slate-900">
                Final Knowledge-Check Quiz ({mcqs.length} MCQs)
              </h2>
            </div>
            {quizSubmitted && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-bold text-[#6D28D9]">
                <Award className="w-3.5 h-3.5" />
                Score: {computedScore} / {mcqs.length}
              </span>
            )}
          </div>

          <div className="space-y-5">
            {mcqs.map((q, qIdx) => {
              const selected = quizAnswers[String(qIdx)];
              const isCorrect = selected === q.correct_index;
              return (
                <div
                  key={qIdx}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const chosen = selected === oIdx;
                      let btnStyle =
                        "border-slate-300 bg-white text-slate-700 hover:border-purple-400";
                      if (quizSubmitted) {
                        if (oIdx === q.correct_index) {
                          btnStyle =
                            "border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold";
                        } else if (chosen) {
                          btnStyle =
                            "border-red-400 bg-red-50 text-red-700 font-semibold";
                        }
                      } else if (chosen) {
                        btnStyle =
                          "border-[#7C3AED] bg-purple-50 text-[#6D28D9] font-semibold";
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => {
                            setQuizSubmitted(false);
                            setQuizAnswers((prev) => ({
                              ...prev,
                              [String(qIdx)]: oIdx,
                            }));
                          }}
                          className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p
                      className={`text-xs px-3 py-2 rounded border ${
                        isCorrect
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                          : "bg-amber-50 border-amber-200 text-amber-800"
                      }`}
                    >
                      {isCorrect ? "Correct: " : "Explanation: "}
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleSubmitQuiz}
            className="px-5 py-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
          >
            Submit Knowledge Check
          </button>
        </section>
      )}

      {/* 5 Coding Practice Questions */}
      {challenges.length > 0 && currentChallenge && (
        <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#7C3AED]" />
              <h2 className="text-base font-bold text-slate-900">
                Coding Practice Questions ({passedChallenges.length}/{challenges.length} Passed)
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {challenges.map((ch, idx) => {
              const passed = passedChallenges.includes(ch.id);
              const active = idx === activeChallengeIdx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChallengeIdx(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                    active
                      ? "bg-[#7C3AED] text-white border-[#7C3AED]"
                      : passed
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {passed && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>Challenge {idx + 1}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 rounded-lg bg-purple-50/50 border border-purple-200 space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">{currentChallenge.title}</h3>
            <p className="text-xs text-slate-700">{currentChallenge.prompt}</p>
            <p className="text-[11px] text-[#6D28D9]">
              <strong>Hint:</strong> {currentChallenge.hint}
            </p>
          </div>

          <PythonPracticeLab
            key={currentChallenge.id}
            title={currentChallenge.title}
            initialCode={currentChallenge.starter_code}
            testCode={currentChallenge.test_code}
            height={220}
            onTestPass={() => handleChallengePassed(currentChallenge.id)}
          />
        </section>
      )}
    </div>
  );
}
