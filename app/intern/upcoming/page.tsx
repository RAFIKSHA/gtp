"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, CalendarClock, Code2, FolderKanban, Loader2, Share2 } from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { internApiFetch } from "@/lib/intern/api";
import type { DailyScheduleDayItem } from "@/types/internship";

function UpcomingTasksContent() {
  const [currentDay, setCurrentDay] = useState(1);
  const [days, setDays] = useState<DailyScheduleDayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    internApiFetch<{ current_day: number; upcoming_days: DailyScheduleDayItem[] }>("/student/upcoming")
      .then((res) => {
        setCurrentDay(res.current_day);
        setDays(res.upcoming_days || []);
      })
      .catch((err) => setErrorMsg(err instanceof Error ? err.message : "Failed to load upcoming schedule."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
        <span>Loading upcoming internship schedule...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
          <CalendarClock className="w-4 h-4" />
          <span>Current Day: Day {String(currentDay).padStart(2, "0")}</span>
        </div>
        <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
          Upcoming Internship Schedule
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Preview your upcoming learning topics, practice exercises, coding problem targets, project milestones, and LinkedIn activities.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">{errorMsg}</div>
      )}

      {days.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
          No future days are scheduled yet after Day {String(currentDay).padStart(2, "0")}.
        </div>
      ) : (
        <div className="space-y-4">
          {days.map((d) => (
            <div key={d.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-lg bg-[#12131A] text-white font-intern-mono text-xs font-bold">
                    DAY {String(d.day_number).padStart(2, "0")}
                  </span>
                  <h2 className="text-base font-bold text-slate-900">{d.title}</h2>
                </div>
                {d.scheduled_date && (
                  <span className="text-xs font-semibold text-slate-500">{d.scheduled_date}</span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-500 flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-[#6D28D9]" /> Learning
                  </div>
                  <div className="text-slate-800 font-medium">
                    {d.learning_modules.length > 0
                      ? d.learning_modules.map((m) => m.title).join(", ")
                      : d.linked_practice_chapter?.title || "—"}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-500 flex items-center gap-1">
                    <Code2 className="w-3.5 h-3.5 text-[#1E56E8]" /> Coding Problems
                  </div>
                  <div className="text-slate-800 font-medium">
                    {d.coding_problems.length} assigned question{d.coding_problems.length === 1 ? "" : "s"}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-500 flex items-center gap-1">
                    <FolderKanban className="w-3.5 h-3.5 text-[#EA580C]" /> Project Milestone
                  </div>
                  <div className="text-slate-800 font-medium">
                    {d.project?.task?.title || d.project?.project_name || "—"}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-500 flex items-center gap-1">
                    <Share2 className="w-3.5 h-3.5 text-blue-600" /> LinkedIn Activity
                  </div>
                  <div className="text-slate-800 font-medium">
                    {d.linkedin_required ? "Mandatory learning share" : "Optional"}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function InternUpcomingPage() {
  return (
    <InternShell requiredRole="student">
      {() => <UpcomingTasksContent />}
    </InternShell>
  );
}
