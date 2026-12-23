"use client";

import React, { useState, useEffect, use, Suspense } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Loader2,
  AlertCircle,
  Sparkles,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FullscreenButton } from "@/components/ui/FullscreenButton";
import NotesRenderer from "@/components/learning/NotesRenderer";
import { fetchTopicDetail, toggleTopicCompletion } from "@/lib/api/questions";
import { useBranch } from "@/context/BranchContext";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import type { TopicDetailResponse } from "@/types/question";

interface TopicNotesPageProps {
  params: Promise<{
    subjectSlug: string;
    topicSlug: string;
  }>;
}

function TopicNotesContent({
  subjectSlug,
  topicSlug,
}: {
  subjectSlug: string;
  topicSlug: string;
}) {
  const { branch, branchHref } = useBranch();
  const [topic, setTopic] = useState<TopicDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchTopicDetail(subjectSlug, topicSlug);
        if (active) setTopic(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load study notes for this topic."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [subjectSlug, topicSlug]);

  const handleToggleComplete = async () => {
    if (!topic || toggling) return;
    setToggling(true);
    try {
      const res = await toggleTopicCompletion(topic.id);
      setTopic((prev) => {
        if (!prev) return prev;
        const delta = res.is_completed === prev.is_completed ? 0 : res.is_completed ? 1 : -1;
        return {
          ...prev,
          is_completed: res.is_completed,
          subject: {
            ...prev.subject,
            completed_topics: Math.max(0, prev.subject.completed_topics + delta),
          },
        };
      });
    } catch (err) {
      console.error("Failed to toggle completion:", err);
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#8B16F7]" />
        <p className="text-xs text-[var(--text-secondary)]">Loading study notes...</p>
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-[var(--text-primary)]">
          Notes Not Available
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          {error || "The requested topic could not be found or is unpublished."}
        </p>
        <Link href="/learning-path">
          <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
            Back to Guided Learning Path
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Breadcrumb Navigation */}
      <Breadcrumbs
        items={[
          { label: `GATE ${branch}`, href: branchHref("/dashboard") },
          { label: "Syllabus", href: branchHref("/syllabus") },
          { label: topic.subject.name, href: branchHref(`/subjects/${topic.subject.slug}`) },
          { label: topic.name },
        ]}
      />

      {/* Topic Header Card */}
      <header className="p-6 md:p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="purple" size="sm">
              {topic.subject.name}
            </Badge>
            <Badge variant="outline" size="sm">
              Topic {topic.topic_position} of {topic.subject.total_topics}
            </Badge>
            <Badge variant="outline" size="sm">
              {topic.subject.completed_topics} / {topic.subject.total_topics} Complete
            </Badge>
          </div>

          <button
            onClick={handleToggleComplete}
            disabled={toggling}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all disabled:opacity-60 ${
              topic.is_completed
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                : "bg-[var(--bg-surface-elevated)] border-[var(--border-strong)] text-[var(--text-primary)] hover:border-emerald-500"
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 ${
                topic.is_completed ? "text-emerald-500" : "text-[var(--text-muted)]"
              }`}
            />
            <span>
              {toggling
                ? "Saving..."
                : topic.is_completed
                ? "Completed"
                : "Mark as Complete"}
            </span>
          </button>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
            {topic.order_index}. {topic.name}
          </h1>
          {topic.summary && (
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {topic.summary}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link href={branchHref("/practice", { subject: topic.subject.slug, topic: topic.slug })}>
            <Button
              variant="gradient"
              size="sm"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              leftIcon={<Sparkles className="w-3.5 h-3.5" />}
            >
              Start Practice ({topic.questions_count} Questions)
            </Button>
          </Link>
          <Link href={branchHref("/pyq", { subject: topic.subject.slug, topic: topic.slug })}>
            <Button variant="secondary" size="sm">
              Topic PYQs
            </Button>
          </Link>
          <Link href={branchHref(`/subjects/${topic.subject.slug}`)}>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
            >
              Back to {topic.subject.name}
            </Button>
          </Link>
          <FullscreenButton showLabel />
        </div>
      </header>

      {/* Main Detailed Study Notes */}
      <article className="p-6 md:p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
        <NotesRenderer
          markdown={topic.concept_notes}
          diagrams={topic.diagrams || []}
        />
      </article>

      {/* Quick Revision Section */}
      {topic.quick_revision && topic.quick_revision.trim() && (
        <section className="p-6 md:p-7 rounded-3xl bg-[var(--bg-surface)] border border-[#8B16F7]/30 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#8B16F7]/15 flex items-center justify-center text-[#8B16F7]">
              <Zap className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Quick Revision Summary
            </h2>
          </div>
          <NotesRenderer markdown={topic.quick_revision} />
        </section>
      )}

      {/* Action CTA Footer */}
      <div className="p-6 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Ready to test your understanding?
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Attempt all {topic.questions_count} original practice questions for{" "}
            <strong className="text-[var(--text-primary)]">{topic.name}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={topic.is_completed ? "secondary" : "primary"}
            size="sm"
            isLoading={toggling}
            onClick={handleToggleComplete}
            leftIcon={<CheckCircle2 className="w-4 h-4" />}
          >
            {topic.is_completed ? "Marked Complete" : "Mark as Complete"}
          </Button>
          <Link href={branchHref("/practice", { subject: topic.subject.slug, topic: topic.slug })}>
            <Button
              variant="gradient"
              size="sm"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Start Practice
            </Button>
          </Link>
          <Link href={branchHref("/pyq", { subject: topic.subject.slug, topic: topic.slug })}>
            <Button variant="secondary" size="sm">
              Topic PYQs
            </Button>
          </Link>
        </div>
      </div>

      {/* Previous / Next Topic Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        {topic.previous_topic ? (
          <Link
            href={branchHref(`/learning-path/${topic.subject.slug}/${topic.previous_topic.slug}`)}
            className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#8B16F7]/50 transition-all flex items-center gap-3 group"
          >
            <ArrowLeft className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[#8B16F7] shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)] block">
                Previous Topic
              </span>
              <span className="text-xs font-semibold text-[var(--text-primary)] truncate block">
                {topic.previous_topic.name}
              </span>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {topic.next_topic ? (
          <Link
            href={branchHref(`/learning-path/${topic.subject.slug}/${topic.next_topic.slug}`)}
            className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#8B16F7]/50 transition-all flex items-center justify-end text-right gap-3 group"
          >
            <div className="min-w-0">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)] block">
                Next Topic
              </span>
              <span className="text-xs font-semibold text-[var(--text-primary)] truncate block">
                {topic.next_topic.name}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[#8B16F7] shrink-0" />
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}

export default function TopicNotesPage({ params }: TopicNotesPageProps) {
  const { subjectSlug, topicSlug } = use(params);
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#8B16F7]" />
          <p className="text-xs text-[var(--text-secondary)]">Loading study notes...</p>
        </div>
      }
    >
      <TopicNotesContent subjectSlug={subjectSlug} topicSlug={topicSlug} />
    </Suspense>
  );
}
