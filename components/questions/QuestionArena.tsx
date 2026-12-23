"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  HelpCircle,
  Sparkles,
  Loader2,
  BookOpen,
  RotateCcw,
  Layers,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { BranchSwitcher } from "@/components/navigation/BranchSwitcher";
import { useBranch } from "@/context/BranchContext";
import {
  fetchPracticeQuestions,
  fetchQuestionFiltersMeta,
  fetchSubjects,
  submitQuestionAnswer,
  toggleQuestionBookmark,
} from "@/lib/api/questions";
import type { EvaluationResult, QuestionListItem, SubjectItem } from "@/types/question";

interface QuestionArenaProps {
  mode: "practice" | "pyq";
}

export function QuestionArena({ mode }: QuestionArenaProps) {
  const isPyqMode = mode === "pyq";
  const searchParams = useSearchParams();
  const { branch, branchMeta, branchHref } = useBranch();

  const initialSubject = searchParams.get("subject") || "";
  const initialTopic = searchParams.get("topic") || "";
  const initialType = searchParams.get("type") || "ALL";
  const initialDifficulty = searchParams.get("difficulty") || "ALL";
  const initialYearStr = searchParams.get("year") || "";
  const initialQuestionId = searchParams.get("questionId") || "";

  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [availableYears, setAvailableYears] = useState<number[]>([]);
  const [questions, setQuestions] = useState<QuestionListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject);
  const [selectedTopic, setSelectedTopic] = useState<string>(initialTopic);
  const [selectedType, setSelectedType] = useState<string>(initialType);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>(initialDifficulty);
  const [selectedYear, setSelectedYear] = useState<string>(initialYearStr);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [mcqAnswer, setMcqAnswer] = useState<number | null>(null);
  const [msqAnswer, setMsqAnswer] = useState<number[]>([]);
  const [natAnswer, setNatAnswer] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [startTime, setStartTime] = useState<number>(0);

  useEffect(() => {
    setStartTime(Date.now());
  }, []);

  // Sync URL subject/topic if navigated from another page with params
  useEffect(() => {
    const s = searchParams.get("subject") || "";
    const t = searchParams.get("topic") || "";
    if (s !== selectedSubject) setSelectedSubject(s);
    if (t !== selectedTopic) setSelectedTopic(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Load branch-scoped subjects and year/filter metadata whenever branch changes
  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetchSubjects(branch, branchMeta.backendBranchCode),
      fetchQuestionFiltersMeta({ branch, is_pyq: isPyqMode ? true : undefined }),
    ]).then(([subRes, metaRes]) => {
      if (!active) return;
      const loadedSubjects = subRes.status === "fulfilled" ? subRes.value || [] : [];
      setSubjects(loadedSubjects);

      // If currently selected subject does not belong to this branch, clear it cleanly
      if (
        selectedSubject &&
        loadedSubjects.length > 0 &&
        !loadedSubjects.some((s) => s.slug === selectedSubject)
      ) {
        setSelectedSubject("");
        setSelectedTopic("");
      }

      if (metaRes.status === "fulfilled" && metaRes.value) {
        setAvailableYears(metaRes.value.years || []);
      } else {
        setAvailableYears([]);
      }
    });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch, branchMeta.backendBranchCode, isPyqMode]);

  const resetInputs = () => {
    setMcqAnswer(null);
    setMsqAnswer([]);
    setNatAnswer("");
    setEvaluation(null);
    setStartTime(Date.now());
  };

  // Load filtered questions strictly scoped to branch
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPracticeQuestions({
      branch,
      paper: branch,
      subject: selectedSubject || undefined,
      topic: selectedTopic || undefined,
      type: selectedType !== "ALL" ? selectedType : undefined,
      difficulty: selectedDifficulty !== "ALL" ? selectedDifficulty : undefined,
      is_pyq: isPyqMode ? true : undefined,
      year: selectedYear ? Number(selectedYear) : undefined,
    })
      .then((data) => {
        if (!active) return;
        const list = data || [];
        setQuestions(list);
        if (initialQuestionId) {
          const targetIdx = list.findIndex((q) => String(q.id) === initialQuestionId);
          setCurrentIndex(targetIdx >= 0 ? targetIdx : 0);
        } else {
          setCurrentIndex(0);
        }
        resetInputs();
      })
      .catch(() => {
        if (active) setQuestions([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    branch,
    selectedSubject,
    selectedTopic,
    selectedType,
    selectedDifficulty,
    selectedYear,
    isPyqMode,
    initialQuestionId,
  ]);

  const activeSubjectObj = useMemo(
    () => subjects.find((s) => s.slug === selectedSubject),
    [subjects, selectedSubject]
  );

  const currentQuestion = questions[currentIndex] || null;

  const toggleMsqOption = (idx: number) => {
    if (evaluation) return;
    setMsqAnswer((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx].sort()
    );
  };

  const handleSubmit = async () => {
    if (!currentQuestion) return;

    let selectedAnswer: unknown = null;
    if (currentQuestion.question_type === "MCQ") {
      if (mcqAnswer === null) return;
      selectedAnswer = mcqAnswer;
    } else if (currentQuestion.question_type === "MSQ") {
      if (msqAnswer.length === 0) return;
      selectedAnswer = msqAnswer;
    } else if (currentQuestion.question_type === "NAT") {
      if (!natAnswer.trim()) return;
      selectedAnswer = parseFloat(natAnswer);
    }

    setSubmitting(true);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    try {
      const result = await submitQuestionAnswer(currentQuestion.id, selectedAnswer, timeTaken);
      setEvaluation(result);
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === currentQuestion.id
            ? { ...q, attempt_status: result.is_correct ? "correct" : "incorrect" }
            : q
        )
      );
    } catch (err) {
      console.error("Failed to evaluate answer:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookmarkToggle = async () => {
    if (!currentQuestion) return;
    try {
      const res = await toggleQuestionBookmark(currentQuestion.id);
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === currentQuestion.id ? { ...q, is_bookmarked: res.is_bookmarked } : q
        )
      );
    } catch {
      // Ignore bookmark errors
    }
  };

  const goToIndex = (idx: number) => {
    if (idx < 0 || idx >= questions.length) return;
    setCurrentIndex(idx);
    resetInputs();
  };

  const hasAnswerSelected =
    (currentQuestion?.question_type === "MCQ" && mcqAnswer !== null) ||
    (currentQuestion?.question_type === "MSQ" && msqAnswer.length > 0) ||
    (currentQuestion?.question_type === "NAT" && natAnswer.trim().length > 0);

  const resetAllFilters = () => {
    setSelectedSubject("");
    setSelectedTopic("");
    setSelectedType("ALL");
    setSelectedDifficulty("ALL");
    setSelectedYear("");
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div>
        <Breadcrumbs
          items={[
            { label: `GATE ${branch}`, href: branchHref("/dashboard") },
            ...(activeSubjectObj
              ? [
                  {
                    label: activeSubjectObj.name,
                    href: branchHref(`/subjects/${activeSubjectObj.slug}`),
                  },
                ]
              : []),
            { label: isPyqMode ? "Previous Year Questions" : "Practice Arena" },
          ]}
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2 pb-4 border-b border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                {isPyqMode
                  ? `GATE ${branch} Previous Year Questions`
                  : `GATE ${branch} Practice Arena`}
              </h1>
              <Badge variant={isPyqMode ? "purple" : "blue"} size="sm">
                {isPyqMode ? "Official PYQ Archive" : "Interactive Drills"}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {isPyqMode
                ? `Filter authentic GATE ${branch} past paper questions by subject, topic, year, difficulty, and format.`
                : `Solve GATE ${branch} MCQ, MSQ, and NAT problems with official marking and instant solutions.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {selectedSubject && (
              <Link href={branchHref(`/subjects/${selectedSubject}`)}>
                <Button variant="secondary" size="sm" leftIcon={<Layers className="w-3.5 h-3.5" />}>
                  Back to Subject
                </Button>
              </Link>
            )}
            {selectedSubject && selectedTopic && (
              <Link href={branchHref(`/learning-path/${selectedSubject}/${selectedTopic}`)}>
                <Button variant="secondary" size="sm" leftIcon={<BookOpen className="w-3.5 h-3.5" />}>
                  Topic Notes
                </Button>
              </Link>
            )}
            <Link
              href={branchHref(isPyqMode ? "/practice" : "/pyq", {
                subject: selectedSubject || undefined,
                topic: selectedTopic || undefined,
              })}
            >
              <Button variant="ghost" size="sm">
                {isPyqMode ? "Open Practice Arena →" : "Open PYQ Archive →"}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 1. Branch Filter */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <BranchSwitcher compact label="Branch:" />
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#2563EB] self-start sm:self-auto"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Filters
          </button>
        </div>

        {/* Remaining 5 Filters: Subject, Topic, Year, Difficulty, Question Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Subject ({branch})
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setSelectedTopic("");
              }}
              className="w-full px-3 py-2 rounded-xl text-xs bg-white border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All {branch} Subjects</option>
              {subjects.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Topic {activeSubjectObj ? `(${activeSubjectObj.topics.length})` : ""}
            </label>
            <select
              value={selectedTopic}
              disabled={!activeSubjectObj}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-white border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              <option value="">All Topics</option>
              {activeSubjectObj?.topics.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-white border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Years</option>
              {availableYears.map((yr) => (
                <option key={yr} value={String(yr)}>
                  GATE {yr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Difficulty
            </label>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-white border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Question Type
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs bg-white border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Types (MCQ / MSQ / NAT)</option>
              <option value="MCQ">MCQ (Single Choice)</option>
              <option value="MSQ">MSQ (Multi-Select)</option>
              <option value="NAT">NAT (Numerical)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Question Navigator Strip */}
      {!loading && questions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
            <span>
              Question <strong className="text-slate-900">{currentIndex + 1}</strong> of{" "}
              <strong className="text-slate-900">{questions.length}</strong>
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-emerald-700">
              Attempted:{" "}
              {questions.filter((q) => q.attempt_status && q.attempt_status !== "unattempted").length}
            </span>
            <span className="text-slate-500">
              Unattempted:{" "}
              {questions.filter((q) => !q.attempt_status || q.attempt_status === "unattempted").length}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {questions.slice(0, 30).map((q, idx) => {
              const statusClass =
                idx === currentIndex
                  ? "bg-[#2563EB] text-white border-[#2563EB]"
                  : q.attempt_status === "correct"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:border-emerald-500"
                  : q.attempt_status === "incorrect"
                  ? "bg-rose-50 text-rose-700 border-rose-300 hover:border-rose-500"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300";
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors border ${statusClass}`}
                >
                  {idx + 1}
                </button>
              );
            })}
            {questions.length > 30 && (
              <span className="text-xs text-slate-400 px-1">+{questions.length - 30} more</span>
            )}
          </div>
        </div>
      )}

      {/* Question Card */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
          <p className="text-xs text-slate-500">Loading GATE {branch} questions...</p>
        </div>
      ) : questions.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-4">
          <HelpCircle className="w-10 h-10 text-slate-400 mx-auto" />
          <h2 className="font-bold text-base text-slate-900">
            No {isPyqMode ? "PYQs" : "questions"} match these filters in GATE {branch}
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Reset filters or switch branches to browse published GATE question banks.
          </p>
          <Button variant="primary" size="sm" onClick={resetAllFilters}>
            Reset All Filters
          </Button>
        </div>
      ) : currentQuestion ? (
        <div className="p-6 md:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blue" size="sm">
                {currentQuestion.subject_name}
              </Badge>
              <Badge variant="outline" size="sm">
                {currentQuestion.topic_name}
              </Badge>
              <Badge variant="purple" size="sm">
                {currentQuestion.question_type}
              </Badge>
              <Badge variant="outline" size="sm">
                {currentQuestion.difficulty}
              </Badge>
              {currentQuestion.is_pyq && currentQuestion.pyq_year && (
                <Badge variant="warning" size="sm">
                  GATE {currentQuestion.pyq_year}
                  {currentQuestion.paper_set ? ` • ${currentQuestion.paper_set}` : ""}
                  {currentQuestion.question_number ? ` • Q.${currentQuestion.question_number}` : ""}
                </Badge>
              )}
              {currentQuestion.subtopic && (
                <Badge variant="outline" size="sm">
                  {currentQuestion.subtopic}
                </Badge>
              )}
              {currentQuestion.attempt_status && currentQuestion.attempt_status !== "unattempted" && (
                <Badge
                  variant={currentQuestion.attempt_status === "correct" ? "success" : "destructive"}
                  size="sm"
                >
                  {currentQuestion.attempt_status === "correct" ? "Attempted • Correct" : "Attempted • Incorrect"}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="font-semibold text-emerald-600">
                +{currentQuestion.marks} Mark{currentQuestion.marks > 1 ? "s" : ""}
              </span>
              <span className="text-rose-600 font-medium">
                {currentQuestion.negative_mark > 0
                  ? `-${currentQuestion.negative_mark} Neg`
                  : "No Neg"}
              </span>
              <button
                type="button"
                onClick={handleBookmarkToggle}
                aria-label="Bookmark question"
                className={`p-1.5 rounded-lg transition-colors ${
                  currentQuestion.is_bookmarked
                    ? "text-amber-600 bg-amber-50"
                    : "text-slate-400 hover:text-amber-600 hover:bg-slate-50"
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 ${currentQuestion.is_bookmarked ? "fill-current" : ""}`}
                />
              </button>
            </div>
          </div>

          <div className="text-base md:text-lg font-medium text-slate-900 leading-relaxed whitespace-pre-line">
            {currentQuestion.statement}
          </div>

          {/* MCQ Options */}
          {currentQuestion.question_type === "MCQ" && currentQuestion.options && (
            <div className="space-y-3">
              {currentQuestion.options.map((opt, index) => {
                const isSelected = mcqAnswer === index;
                const isCorrect = evaluation && evaluation.correct_answer === index;
                const isWrong = evaluation && isSelected && !evaluation.is_correct;

                return (
                  <div
                    key={index}
                    onClick={() => !evaluation && setMcqAnswer(index)}
                    className={`flex items-center gap-3.5 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      isCorrect
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 font-medium"
                        : isWrong
                        ? "bg-rose-50 border-rose-500 text-rose-800"
                        : isSelected
                        ? "bg-blue-50 border-[#2563EB] text-slate-900"
                        : "bg-slate-50/50 border-slate-200 hover:border-blue-300 text-slate-800"
                    }`}
                  >
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs bg-white border border-slate-200 shrink-0">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="text-sm font-mono">{opt}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* MSQ Options */}
          {currentQuestion.question_type === "MSQ" && currentQuestion.options && (
            <div className="space-y-3">
              <p className="text-xs text-[#7C3AED] font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Multiple Select: Select all correct options.
              </p>
              {currentQuestion.options.map((opt, index) => {
                const isSelected = msqAnswer.includes(index);
                return (
                  <div
                    key={index}
                    onClick={() => toggleMsqOption(index)}
                    className={`flex items-center gap-3.5 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      isSelected
                        ? "bg-purple-50 border-[#7C3AED] text-slate-900"
                        : "bg-slate-50/50 border-slate-200 hover:border-purple-300 text-slate-800"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      readOnly
                      className="w-4 h-4 accent-[#7C3AED]"
                    />
                    <span className="text-sm font-mono">{opt}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* NAT Input */}
          {currentQuestion.question_type === "NAT" && (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Enter Numerical Answer:
              </label>
              <input
                type="number"
                step="any"
                disabled={evaluation !== null}
                value={natAnswer}
                onChange={(e) => setNatAnswer(e.target.value)}
                placeholder="Type numerical value..."
                className="max-w-xs w-full px-4 py-2.5 rounded-xl text-sm font-mono bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Navigation & Submit Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentIndex === 0}
              onClick={() => goToIndex(currentIndex - 1)}
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
            >
              Previous
            </Button>

            <div className="flex items-center gap-2">
              {!evaluation && (
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={submitting}
                  disabled={!hasAnswerSelected}
                  onClick={handleSubmit}
                >
                  Check Answer & View Solution
                </Button>
              )}
              <Button
                variant={evaluation ? "gradient" : "secondary"}
                size="sm"
                disabled={currentIndex >= questions.length - 1}
                onClick={() => goToIndex(currentIndex + 1)}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Next Question
              </Button>
            </div>
          </div>

          {/* Solution & Evaluation Drawer */}
          {evaluation && (
            <div
              className={`p-6 rounded-2xl border space-y-4 ${
                evaluation.is_correct
                  ? "bg-emerald-50/70 border-emerald-200"
                  : "bg-rose-50/70 border-rose-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {evaluation.is_correct ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span className="font-bold text-sm text-emerald-700">
                        {evaluation.message || "Correct Answer!"}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600" />
                      <span className="font-bold text-sm text-rose-700">
                        {evaluation.message || "Incorrect Answer"}
                      </span>
                    </>
                  )}
                </div>
                <Badge variant={evaluation.is_correct ? "success" : "destructive"} size="sm">
                  {evaluation.marks_awarded > 0
                    ? `+${evaluation.marks_awarded} Marks`
                    : `${evaluation.marks_awarded} Marks`}
                </Badge>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 flex flex-wrap items-center gap-2">
                <span className="font-bold text-emerald-700">Correct Answer:</span>
                <span className="font-mono font-semibold">
                  {currentQuestion.question_type === "MCQ" &&
                  currentQuestion.options &&
                  typeof evaluation.correct_answer === "number"
                    ? `${String.fromCharCode(65 + evaluation.correct_answer)}) ${
                        currentQuestion.options[evaluation.correct_answer] ?? ""
                      }`
                    : currentQuestion.question_type === "MSQ" &&
                      currentQuestion.options &&
                      Array.isArray(evaluation.correct_answer)
                    ? evaluation.correct_answer
                        .map(
                          (idx: number) =>
                            `${String.fromCharCode(65 + idx)}) ${currentQuestion.options?.[idx] ?? ""}`
                        )
                        .join(" · ")
                    : typeof evaluation.correct_answer === "object" &&
                      evaluation.correct_answer !== null
                    ? `${evaluation.correct_answer.min} to ${evaluation.correct_answer.max}`
                    : String(evaluation.correct_answer)}
                </span>
              </div>

              <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-2 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                <span className="font-bold text-sm text-[#7C3AED] block">
                  Step-by-Step Explanation:
                </span>
                {evaluation.detailed_explanation || "Verified solution provided for this GATE question."}
                {(evaluation.source_reference || evaluation.verification_status) && (
                  <p className="pt-3 mt-3 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
                    Source: {evaluation.source_reference || "Official GATE PYQ Archive"}{" "}
                    {evaluation.verification_status ? `(${evaluation.verification_status})` : ""}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
