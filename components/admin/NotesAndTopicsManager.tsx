"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  PlusCircle,
  Edit3,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Upload,
  Trash2,
  FileText,
  Table2,
  Save,
  Loader2,
  Archive,
  RotateCcw,
  CheckCircle2,
  HelpCircle,
  X,
  Image as ImageIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import NotesRenderer from "@/components/learning/NotesRenderer";
import type { TopicDiagram } from "@/types/question";

interface SubjectOption {
  id: number;
  name: string;
  slug: string;
  paper_code?: string;
}

interface AdminTopicRecord {
  id: number;
  subject: number;
  subject_name: string;
  subject_slug: string;
  name: string;
  slug: string;
  order_index: number;
  summary: string;
  concept_notes: string;
  quick_revision: string;
  diagrams: TopicDiagram[];
  is_active: boolean;
  is_published: boolean;
  questions_count: number;
  updated_at?: string;
}

interface AdminQuestionRecord {
  id: string;
  topic: number;
  question_type: "MCQ" | "MSQ" | "NAT";
  statement: string;
  options: string[] | null;
  correct_answer: any;
  detailed_explanation: string;
  marks: number;
  negative_mark: number;
  is_pyq: boolean;
  pyq_year: number | null;
  difficulty: "Easy" | "Medium" | "Hard";
}

interface NotesAndTopicsManagerProps {
  subjects: SubjectOption[];
  adminHeaders: Record<string, string>;
  onRefreshParent: () => Promise<void>;
}

const LOGIC_SYMBOLS = ["¬", "∧", "∨", "→", "↔", "⊕", "≡", "∀", "∃", "∈", "⊆", "2ⁿ", "x²"];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function buildTruthTableMarkdown(vars: number, extraExpr: string): string {
  const names = ["p", "q", "r"].slice(0, vars);
  const expr = extraExpr.trim();
  const headers = expr ? [...names, expr] : names;
  const rows: string[] = [];
  const total = Math.pow(2, vars);

  for (let mask = 0; mask < total; mask++) {
    const vals = names.map((_, idx) => ((mask >> (vars - 1 - idx)) & 1 ? "F" : "T"));
    if (expr) vals.push("T");
    rows.push(`| ${vals.join(" | ")} |`);
  }

  return `\n\n| ${headers.join(" | ")} |\n| ${headers.map(() => "---").join(" | ")} |\n${rows.join("\n")}\n`;
}

export default function NotesAndTopicsManager({
  subjects,
  adminHeaders,
  onRefreshParent,
}: NotesAndTopicsManagerProps) {
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  // Default to Discrete Mathematics when available
  const defaultSubject =
    subjects.find((s) => s.slug === "discrete-mathematics")?.id || subjects[0]?.id || 0;

  const [selectedSubjectId, setSelectedSubjectId] = useState<number>(defaultSubject);
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [topics, setTopics] = useState<AdminTopicRecord[]>([]);
  const [loadingTopics, setLoadingTopics] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Selected topic for editing/preview
  const [editorOpen, setEditorOpen] = useState<boolean>(false);
  const [editorMode, setEditorMode] = useState<"edit" | "preview" | "questions">("edit");
  const [editingTopicId, setEditingTopicId] = useState<number | null>(null);

  // Topic Form Fields
  const [tName, setTName] = useState("");
  const [tSlug, setTSlug] = useState("");
  const [tOrder, setTOrder] = useState<number>(1);
  const [tSummary, setTSummary] = useState("");
  const [tNotes, setTNotes] = useState("");
  const [tRevision, setTRevision] = useState("");
  const [tDiagrams, setTDiagrams] = useState<TopicDiagram[]>([]);
  const [tActive, setTActive] = useState(true);
  const [tPublished, setTPublished] = useState(true);
  const [savingTopic, setSavingTopic] = useState(false);

  // Upload diagram state
  const [uploading, setUploading] = useState(false);
  const [diagCaption, setDiagCaption] = useState("");

  // Truth table builder state
  const [showTableBuilder, setShowTableBuilder] = useState(false);
  const [ttVars, setTtVars] = useState<number>(2);
  const [ttExpr, setTtExpr] = useState<string>("p → q");

  // Topic practice questions manager
  const [topicQuestions, setTopicQuestions] = useState<AdminQuestionRecord[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [editingQId, setEditingQId] = useState<string | null>(null);
  const [qType, setQType] = useState<"MCQ" | "MSQ" | "NAT">("MCQ");
  const [qStatement, setQStatement] = useState("");
  const [qOptions, setQOptions] = useState<string[]>(["Option A", "Option B", "Option C", "Option D"]);
  const [qCorrectMcq, setQCorrectMcq] = useState<number>(0);
  const [qCorrectMsq, setQCorrectMsq] = useState<number[]>([0]);
  const [qCorrectNat, setQCorrectNat] = useState<string>("0");
  const [qExplanation, setQExplanation] = useState("");
  const [qIsPyq, setQIsPyq] = useState(false);
  const [qPyqYear, setQPyqYear] = useState<number>(2024);
  const [qDifficulty, setQDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy");
  const [savingQ, setSavingQ] = useState(false);

  const loadTopics = useCallback(async (subjId: number) => {
    if (!subjId) return;
    setLoadingTopics(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/topics/?subject_id=${subjId}`, {
        headers: adminHeaders,
      });
      if (res.ok) {
        const data: AdminTopicRecord[] = await res.json();
        setTopics(data);
      }
    } catch (err) {
      console.error("Failed to fetch topics:", err);
    } finally {
      setLoadingTopics(false);
    }
  }, [API_BASE, adminHeaders]);

  const loadTopicQuestions = useCallback(async (topicId: number) => {
    setLoadingQuestions(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/questions/?topic_id=${topicId}`, {
        headers: adminHeaders,
      });
      if (res.ok) {
        setTopicQuestions(await res.json());
      }
    } catch (err) {
      console.error("Failed to load topic questions:", err);
    } finally {
      setLoadingQuestions(false);
    }
  }, [API_BASE, adminHeaders]);

  useEffect(() => {
    if (selectedSubjectId) {
      loadTopics(selectedSubjectId);
    }
  }, [selectedSubjectId]);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const openNewTopic = () => {
    const activeCount = topics.filter((t) => t.is_active).length;
    setEditingTopicId(null);
    setTName("");
    setTSlug("");
    setTOrder(activeCount + 1);
    setTSummary("");
    setTNotes("## Introduction\n\n");
    setTRevision("");
    setTDiagrams([]);
    setTActive(true);
    setTPublished(false);
    setTopicQuestions([]);
    setEditorMode("edit");
    setEditorOpen(true);
  };

  const openEditTopic = (topic: AdminTopicRecord, mode: "edit" | "preview" | "questions" = "edit") => {
    setEditingTopicId(topic.id);
    setTName(topic.name);
    setTSlug(topic.slug);
    setTOrder(topic.order_index);
    setTSummary(topic.summary || "");
    setTNotes(topic.concept_notes || "");
    setTRevision(topic.quick_revision || "");
    setTDiagrams(Array.isArray(topic.diagrams) ? topic.diagrams : []);
    setTActive(topic.is_active);
    setTPublished(topic.is_published);
    setEditorMode(mode);
    setEditorOpen(true);
    resetQuestionForm();
    loadTopicQuestions(topic.id);
  };

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tName.trim()) return alert("Topic name is required.");
    setSavingTopic(true);

    const payload = {
      subject: selectedSubjectId,
      name: tName.trim(),
      slug: (tSlug || slugify(tName)).trim(),
      order_index: Number(tOrder) || 1,
      summary: tSummary,
      concept_notes: tNotes,
      quick_revision: tRevision,
      diagrams: tDiagrams,
      is_active: tActive,
      is_published: tPublished,
    };

    try {
      const url = editingTopicId
        ? `${API_BASE}/api/v1/admin/topics/${editingTopicId}/`
        : `${API_BASE}/api/v1/admin/topics/`;
      const method = editingTopicId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: adminHeaders,
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Failed to save topic");
      }

      const saved: AdminTopicRecord = await res.json();
      setEditingTopicId(saved.id);
      await loadTopics(selectedSubjectId);
      await onRefreshParent();
      notify(`Saved "${saved.name}" (${saved.is_published ? "Published" : "Draft"}).`);
    } catch (err) {
      alert("Error saving topic: " + (err instanceof Error ? err.message : "Unknown error"));
    } finally {
      setSavingTopic(false);
    }
  };

  const handleToggleTopicFlag = async (topic: AdminTopicRecord, field: "is_published" | "is_active") => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/topics/${topic.id}/`, {
        method: "PUT",
        headers: adminHeaders,
        body: JSON.stringify({ [field]: !topic[field] }),
      });
      if (res.ok) {
        await loadTopics(selectedSubjectId);
        await onRefreshParent();
        notify(
          field === "is_published"
            ? `${topic.name} ${!topic.is_published ? "published" : "unpublished"}.`
            : `${topic.name} ${!topic.is_active ? "restored" : "archived safely"}.`
        );
      }
    } catch {
      alert("Failed to update topic status.");
    }
  };

  const handleMoveTopic = async (topic: AdminTopicRecord, direction: "up" | "down") => {
    const visible = topics
      .filter((t) => t.is_active === topic.is_active)
      .sort((a, b) => a.order_index - b.order_index);
    const idx = visible.findIndex((t) => t.id === topic.id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= visible.length) return;

    const current = visible[idx];
    const neighbor = visible[swapIdx];

    const orders = [
      { id: current.id, order_index: neighbor.order_index },
      { id: neighbor.id, order_index: current.order_index },
    ];
    if (orders[0].order_index === orders[1].order_index) {
      orders[0].order_index = swapIdx + 1;
      orders[1].order_index = idx + 1;
    }

    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/topics/reorder/`, {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({ orders }),
      });
      if (res.ok) {
        await loadTopics(selectedSubjectId);
        notify("Updated topic order.");
      }
    } catch {
      alert("Failed to reorder topics.");
    }
  };

  const handleUploadDiagram = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${API_BASE}/api/v1/admin/topics/upload-media/`, {
        method: "POST",
        headers: {
          "X-Admin-Role": "true",
        },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Upload failed" }));
        throw new Error(err.error || "Upload failed");
      }

      const data = await res.json();
      setTDiagrams((prev) => [
        ...prev,
        {
          url: data.url,
          alt: diagCaption.trim() || file.name,
          caption: diagCaption.trim() || file.name,
        },
      ]);
      setDiagCaption("");
      notify(`Diagram uploaded (${data.storage === "supabase" ? "Supabase Storage" : "Local Media"}). Save topic to persist.`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to upload diagram");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const resetQuestionForm = () => {
    setEditingQId(null);
    setQType("MCQ");
    setQStatement("");
    setQOptions(["Option A", "Option B", "Option C", "Option D"]);
    setQCorrectMcq(0);
    setQCorrectMsq([0]);
    setQCorrectNat("0");
    setQExplanation("");
    setQIsPyq(false);
    setQPyqYear(2024);
    setQDifficulty("Easy");
  };

  const startEditQuestion = (q: AdminQuestionRecord) => {
    setEditingQId(q.id);
    setQType(q.question_type);
    setQStatement(q.statement);
    setQOptions(
      Array.isArray(q.options) && q.options.length > 0
        ? q.options
        : ["Option A", "Option B", "Option C", "Option D"]
    );
    if (q.question_type === "MCQ") {
      setQCorrectMcq(Number(q.correct_answer) || 0);
    } else if (q.question_type === "MSQ") {
      setQCorrectMsq(Array.isArray(q.correct_answer) ? q.correct_answer : [0]);
    } else {
      setQCorrectNat(
        typeof q.correct_answer === "object" && q.correct_answer !== null
          ? String(q.correct_answer.min ?? 0)
          : String(q.correct_answer ?? 0)
      );
    }
    setQExplanation(q.detailed_explanation);
    setQIsPyq(q.is_pyq);
    setQPyqYear(q.pyq_year || 2024);
    setQDifficulty(q.difficulty);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTopicId) return alert("Save the topic first before adding questions.");
    if (!qStatement.trim()) return alert("Question statement is required.");
    setSavingQ(true);

    let correctAnswer: any = qCorrectMcq;
    if (qType === "MSQ") correctAnswer = qCorrectMsq;
    if (qType === "NAT") correctAnswer = parseFloat(qCorrectNat) || 0;

    const cleanOptions = qType === "NAT" ? null : qOptions.map((o) => o.trim()).filter(Boolean);

    const payload = {
      topic: editingTopicId,
      question_type: qType,
      statement: qStatement.trim(),
      options: cleanOptions,
      correct_answer: correctAnswer,
      detailed_explanation: qExplanation.trim() || "Review the topic notes for detailed explanation.",
      marks: 1,
      negative_mark: qIsPyq && qType === "MCQ" ? 0.33 : 0.0,
      is_pyq: qIsPyq,
      pyq_year: qIsPyq ? qPyqYear : null,
      difficulty: qDifficulty,
    };

    try {
      const url = editingQId
        ? `${API_BASE}/api/v1/admin/questions/${editingQId}/`
        : `${API_BASE}/api/v1/admin/questions/`;
      const method = editingQId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: adminHeaders,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Failed to save question");
      }
      resetQuestionForm();
      await loadTopicQuestions(editingTopicId);
      await loadTopics(selectedSubjectId);
      await onRefreshParent();
      notify(editingQId ? "Practice question updated." : "Practice question added.");
    } catch (err) {
      alert("Error saving question: " + (err instanceof Error ? err.message : "Unknown error"));
    } finally {
      setSavingQ(false);
    }
  };

  const handleDeleteQuestion = async (qid: string) => {
    if (!confirm("Delete this question from the topic?")) return;
    try {
      const res = await fetch(`${API_BASE}/api/v1/admin/questions/${qid}/`, {
        method: "DELETE",
        headers: adminHeaders,
      });
      if (res.ok && editingTopicId) {
        await loadTopicQuestions(editingTopicId);
        await loadTopics(selectedSubjectId);
        notify("Question deleted.");
      }
    } catch {
      alert("Failed to delete question.");
    }
  };

  const visibleTopics = topics
    .filter((t) => (showArchived ? true : t.is_active))
    .sort((a, b) => a.order_index - b.order_index);

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Toolbar */}
      <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
              Select Subject
            </label>
            <select
              value={selectedSubjectId}
              onChange={(e) => {
                setSelectedSubjectId(Number(e.target.value));
                setEditorOpen(false);
              }}
              className="text-xs font-semibold bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] rounded-xl px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#8B16F7]"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} {s.paper_code ? `(${s.paper_code})` : ""}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] mt-4 cursor-pointer">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="accent-[#8B16F7]"
            />
            Show archived legacy topics
          </label>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={openNewTopic}
          leftIcon={<PlusCircle className="w-3.5 h-3.5" />}
        >
          Add New Topic
        </Button>
      </div>

      {statusMessage && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Topic List Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Topics & Study Notes — {selectedSubject?.name || "Subject"}
          </CardTitle>
          <CardDescription>
            Reorder topics, publish/unpublish notes, upload diagrams, build truth tables, and manage topic practice questions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingTopics ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
              <Loader2 className="w-4 h-4 animate-spin text-[#8B16F7]" />
              <span>Loading topics...</span>
            </div>
          ) : visibleTopics.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">
              No active topics found for this subject. Click &ldquo;Add New Topic&rdquo; to create one.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-[var(--border-subtle)] text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2.5 px-3">Order</th>
                    <th className="py-2.5 px-3">Topic Name</th>
                    <th className="py-2.5 px-3 text-center">Diagrams</th>
                    <th className="py-2.5 px-3 text-center">Questions</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {visibleTopics.map((topic) => (
                    <tr
                      key={topic.id}
                      className={`hover:bg-[var(--bg-primary)]/40 transition-colors ${
                        !topic.is_active ? "opacity-60" : ""
                      }`}
                    >
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <span className="font-mono font-bold w-5">{topic.order_index}</span>
                          {topic.is_active && (
                            <>
                              <button
                                onClick={() => handleMoveTopic(topic, "up")}
                                title="Move Up"
                                className="p-1 rounded hover:bg-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleMoveTopic(topic, "down")}
                                title="Move Down"
                                className="p-1 rounded hover:bg-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-semibold text-[var(--text-primary)]">{topic.name}</div>
                        <div className="text-[10px] font-mono text-[var(--text-muted)]">{topic.slug}</div>
                      </td>

                      <td className="py-3 px-3 text-center font-mono">
                        {Array.isArray(topic.diagrams) ? topic.diagrams.length : 0}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <Badge variant="outline" size="sm">
                          {topic.questions_count}
                        </Badge>
                      </td>

                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {!topic.is_active ? (
                          <Badge variant="destructive" size="sm">Archived</Badge>
                        ) : topic.is_published ? (
                          <Badge variant="success" size="sm">Published</Badge>
                        ) : (
                          <Badge variant="warning" size="sm">Draft</Badge>
                        )}
                      </td>

                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditTopic(topic, "edit")}
                            leftIcon={<Edit3 className="w-3 h-3" />}
                          >
                            Edit Notes
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditTopic(topic, "preview")}
                            leftIcon={<Eye className="w-3 h-3" />}
                          >
                            Preview
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditTopic(topic, "questions")}
                            leftIcon={<HelpCircle className="w-3 h-3" />}
                          >
                            Q&amp;A
                          </Button>
                          {topic.is_active && (
                            <button
                              onClick={() => handleToggleTopicFlag(topic, "is_published")}
                              title={topic.is_published ? "Unpublish" : "Publish"}
                              className="p-1.5 rounded-lg hover:bg-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[#8B16F7]"
                            >
                              {topic.is_published ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                          <button
                            onClick={() => handleToggleTopicFlag(topic, "is_active")}
                            title={topic.is_active ? "Archive Topic" : "Restore Topic"}
                            className="p-1.5 rounded-lg hover:bg-[var(--border-subtle)] text-[var(--text-muted)] hover:text-rose-500"
                          >
                            {topic.is_active ? (
                              <Archive className="w-3.5 h-3.5" />
                            ) : (
                              <RotateCcw className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Topic Notes Editor / Preview / Questions Panel */}
      {editorOpen && (
        <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 space-y-5 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2">
              <FileText className="w-4 h-4 text-[#8B16F7]" />
              <h3 className="font-bold text-base text-[var(--text-primary)]">
                {editingTopicId ? `Editing: ${tName || "Topic"}` : "Create New Topic"}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              {(["edit", "preview", "questions"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setEditorMode(m)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                    editorMode === m
                      ? "bg-[#8B16F7] text-white"
                      : "bg-[var(--bg-primary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {m === "questions" ? `Questions (${topicQuestions.length})` : m}
                </button>
              ))}
              <button
                onClick={() => setEditorOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[var(--border-subtle)] text-[var(--text-muted)]"
                aria-label="Close editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* EDIT MODE */}
          {editorMode === "edit" && (
            <form onSubmit={handleSaveTopic} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1">
                    Topic Name *
                  </label>
                  <input
                    required
                    value={tName}
                    onChange={(e) => {
                      setTName(e.target.value);
                      if (!editingTopicId) setTSlug(slugify(e.target.value));
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1">
                    URL Slug *
                  </label>
                  <input
                    required
                    value={tSlug}
                    onChange={(e) => setTSlug(slugify(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={tOrder}
                    onChange={(e) => setTOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl text-xs font-mono bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1">
                  Short Summary
                </label>
                <input
                  value={tSummary}
                  onChange={(e) => setTSummary(e.target.value)}
                  placeholder="One-line overview shown under the topic title..."
                  className="w-full px-3 py-2 rounded-xl text-xs bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                />
              </div>

              {/* Formula & Truth Table Toolbar */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    Detailed Study Notes (Markdown, Math Symbols &amp; Truth Tables)
                  </label>
                  <div className="flex flex-wrap items-center gap-1">
                    {LOGIC_SYMBOLS.map((sym) => (
                      <button
                        type="button"
                        key={sym}
                        onClick={() => setTNotes((prev) => prev + sym)}
                        className="px-2 py-1 rounded-lg text-xs font-mono bg-[var(--bg-primary)] border border-[var(--border-subtle)] hover:border-[#8B16F7] text-[var(--text-primary)]"
                        title={`Insert ${sym}`}
                      >
                        {sym}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowTableBuilder((v) => !v)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#8B16F7]/15 text-[#8B16F7] border border-[#8B16F7]/30"
                    >
                      <Table2 className="w-3 h-3" /> Truth Table
                    </button>
                  </div>
                </div>

                {showTableBuilder && (
                  <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[#8B16F7]/30 flex flex-wrap items-end gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[var(--text-muted)] mb-1">
                        Variables
                      </label>
                      <select
                        value={ttVars}
                        onChange={(e) => setTtVars(Number(e.target.value))}
                        className="px-2.5 py-1.5 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                      >
                        <option value={1}>1 (p)</option>
                        <option value={2}>2 (p, q)</option>
                        <option value={3}>3 (p, q, r)</option>
                      </select>
                    </div>
                    <div className="flex-1 min-w-[160px]">
                      <label className="block text-[10px] font-bold uppercase text-[var(--text-muted)] mb-1">
                        Result Column Expression
                      </label>
                      <input
                        value={ttExpr}
                        onChange={(e) => setTtExpr(e.target.value)}
                        placeholder="e.g. p → q"
                        className="w-full px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                      />
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        setTNotes((prev) => prev + buildTruthTableMarkdown(ttVars, ttExpr));
                        setShowTableBuilder(false);
                      }}
                    >
                      Insert Table
                    </Button>
                  </div>
                )}

                <textarea
                  rows={14}
                  value={tNotes}
                  onChange={(e) => setTNotes(e.target.value)}
                  className="w-full p-3.5 rounded-2xl text-xs font-mono leading-relaxed bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#8B16F7]"
                />
              </div>

              {/* Quick Revision */}
              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1">
                  Quick Revision Summary (Markdown bullets)
                </label>
                <textarea
                  rows={4}
                  value={tRevision}
                  onChange={(e) => setTRevision(e.target.value)}
                  className="w-full p-3 rounded-2xl text-xs font-mono leading-relaxed bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                />
              </div>

              {/* Diagram Uploader & List */}
              <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <ImageIcon className="w-4 h-4 text-[#8B16F7]" />
                    <span>Embedded Diagrams &amp; Images ({tDiagrams.length})</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      placeholder="Caption for next image..."
                      value={diagCaption}
                      onChange={(e) => setDiagCaption(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#8B16F7] text-white cursor-pointer hover:opacity-90">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,.svg"
                        onChange={handleUploadDiagram}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>
                  </div>
                </div>

                {tDiagrams.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {tDiagrams.map((d, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-3"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={d.url}
                          alt={d.alt}
                          className="w-20 h-14 object-contain bg-white rounded-lg border border-[var(--border-subtle)] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                            {d.caption || d.alt}
                          </p>
                          <p className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                            {d.url}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setTDiagrams((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 rounded hover:bg-rose-500/10 text-rose-500"
                          title="Remove diagram"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Publish & Active Toggles */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
                <div className="flex items-center gap-5 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tPublished}
                      onChange={(e) => setTPublished(e.target.checked)}
                      className="accent-[#8B16F7]"
                    />
                    <span className="font-semibold text-[var(--text-primary)]">
                      Published (Visible to students)
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tActive}
                      onChange={(e) => setTActive(e.target.checked)}
                      className="accent-emerald-500"
                    />
                    <span className="font-semibold text-[var(--text-primary)]">Active</span>
                  </label>
                </div>

                <Button
                  type="submit"
                  variant="gradient"
                  size="sm"
                  isLoading={savingTopic}
                  leftIcon={<Save className="w-3.5 h-3.5" />}
                >
                  Save Topic &amp; Notes
                </Button>
              </div>
            </form>
          )}

          {/* PREVIEW MODE */}
          {editorMode === "preview" && (
            <div className="space-y-4">
              <div className="p-6 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-3">
                <Badge variant="purple" size="sm">Live Student Preview</Badge>
                <h2 className="text-2xl font-extrabold text-[var(--text-primary)]">
                  {tOrder}. {tName || "Untitled Topic"}
                </h2>
                {tSummary && <p className="text-sm text-[var(--text-secondary)]">{tSummary}</p>}
                <NotesRenderer markdown={tNotes} diagrams={tDiagrams} />
                {tRevision && (
                  <div className="mt-6 p-4 rounded-2xl bg-[var(--bg-surface)] border border-[#8B16F7]/30">
                    <h4 className="text-sm font-bold text-[var(--text-primary)] mb-2">
                      Quick Revision Summary
                    </h4>
                    <NotesRenderer markdown={tRevision} />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* QUESTIONS MANAGER MODE */}
          {editorMode === "questions" && (
            <div className="space-y-6">
              {!editingTopicId ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Save the topic first before adding practice questions.
                </p>
              ) : (
                <>
                  <form
                    onSubmit={handleSaveQuestion}
                    className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B16F7]">
                        {editingQId ? "Edit Practice Question" : "Add Practice Question to Topic"}
                      </h4>
                      {editingQId && (
                        <button
                          type="button"
                          onClick={resetQuestionForm}
                          className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          Cancel edit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        value={qType}
                        onChange={(e) => setQType(e.target.value as "MCQ" | "MSQ" | "NAT")}
                        className="px-3 py-2 rounded-xl text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                      >
                        <option value="MCQ">MCQ (Single Choice)</option>
                        <option value="MSQ">MSQ (Multiple Select)</option>
                        <option value="NAT">NAT (Numerical)</option>
                      </select>

                      <select
                        value={qDifficulty}
                        onChange={(e) => setQDifficulty(e.target.value as "Easy" | "Medium" | "Hard")}
                        className="px-3 py-2 rounded-xl text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>

                      <label className="flex items-center gap-2 text-xs px-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={qIsPyq}
                          onChange={(e) => setQIsPyq(e.target.checked)}
                          className="accent-amber-500"
                        />
                        Official GATE PYQ
                        {qIsPyq && (
                          <input
                            type="number"
                            value={qPyqYear}
                            onChange={(e) => setQPyqYear(Number(e.target.value))}
                            className="w-20 px-2 py-1 rounded-lg text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                          />
                        )}
                      </label>
                    </div>

                    <textarea
                      rows={2}
                      required
                      placeholder="Question statement..."
                      value={qStatement}
                      onChange={(e) => setQStatement(e.target.value)}
                      className="w-full p-3 rounded-xl text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                    />

                    {qType !== "NAT" ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {qOptions.map((opt, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            {qType === "MCQ" ? (
                              <input
                                type="radio"
                                name="correctMcq"
                                checked={qCorrectMcq === idx}
                                onChange={() => setQCorrectMcq(idx)}
                                className="accent-emerald-500"
                                title="Mark as correct answer"
                              />
                            ) : (
                              <input
                                type="checkbox"
                                checked={qCorrectMsq.includes(idx)}
                                onChange={() =>
                                  setQCorrectMsq((prev) =>
                                    prev.includes(idx)
                                      ? prev.filter((i) => i !== idx)
                                      : [...prev, idx]
                                  )
                                }
                                className="accent-emerald-500"
                              />
                            )}
                            <input
                              value={opt}
                              onChange={(e) =>
                                setQOptions((prev) =>
                                  prev.map((o, i) => (i === idx ? e.target.value : o))
                                )
                              }
                              placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                              className="flex-1 px-2.5 py-1.5 rounded-lg text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="number"
                        step="any"
                        placeholder="Numerical answer"
                        value={qCorrectNat}
                        onChange={(e) => setQCorrectNat(e.target.value)}
                        className="max-w-xs px-3 py-2 rounded-xl text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                      />
                    )}

                    <textarea
                      rows={2}
                      placeholder="Answer and detailed explanation..."
                      value={qExplanation}
                      onChange={(e) => setQExplanation(e.target.value)}
                      className="w-full p-3 rounded-xl text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                    />

                    <div className="flex justify-end">
                      <Button type="submit" size="sm" variant="primary" isLoading={savingQ}>
                        {editingQId ? "Update Question" : "Add Question"}
                      </Button>
                    </div>
                  </form>

                  {/* Questions List */}
                  <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                    {loadingQuestions ? (
                      <div className="py-8 flex justify-center">
                        <Loader2 className="w-5 h-5 animate-spin text-[#8B16F7]" />
                      </div>
                    ) : (
                      topicQuestions.map((q, idx) => (
                        <div
                          key={q.id}
                          className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-mono text-[var(--text-muted)]">
                                #{idx + 1}
                              </span>
                              <Badge variant="purple" size="sm">
                                {q.question_type}
                              </Badge>
                              {q.is_pyq ? (
                                <Badge variant="warning" size="sm">
                                  GATE {q.pyq_year}
                                </Badge>
                              ) : (
                                <Badge variant="outline" size="sm">
                                  Practice
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs font-semibold text-[var(--text-primary)]">
                              {q.statement}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)] truncate">
                              {q.detailed_explanation}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditQuestion(q)}
                              className="p-1.5 rounded hover:bg-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[#8B16F7]"
                              title="Edit question"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteQuestion(q.id)}
                              className="p-1.5 rounded hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-500"
                              title="Delete question"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
