"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  Rocket,
  Search,
  Settings2,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type { InternUser } from "@/types/internship";
import { AdminCurriculumTab } from "./AdminCurriculumTab";
import { InternMultiPicker } from "./InternMultiPicker";

interface SyllabusSubjectRef {
  id: string;
  title: string;
  track: string;
  estimated_hours?: number;
  chapters: Array<{ id: string; title: string; order_index?: number; step_count?: number }>;
}

interface AdminCoursesConnectTabProps {
  selectedInternIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onChanged: () => void;
}

export function AdminCoursesConnectTab({
  selectedInternIds,
  onSelectionChange,
  onChanged,
}: AdminCoursesConnectTabProps) {
  const [subTab, setSubTab] = useState<"connect" | "curriculum">("connect");
  const [students, setStudents] = useState<InternUser[]>([]);
  const [subjects, setSubjects] = useState<SyllabusSubjectRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Course Selection & Schedule Options
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [subjectSearch, setSubjectSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [scheduleMode, setScheduleMode] = useState<"auto_chapters" | "one_subject_per_day">(
    "auto_chapters"
  );
  const [skipWeekends, setSkipWeekends] = useState(true);
  const [unlockChapters, setUnlockChapters] = useState(true);
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("12:00");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, sylRes] = await Promise.all([
        internApiFetch<{ students: InternUser[] }>("/admin/students"),
        internApiFetch<{ practice_modules: SyllabusSubjectRef[] }>("/admin/practice-modules-index"),
      ]);
      setStudents(sRes.students || []);
      setSubjects(sylRes.practice_modules || []);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load courses & interns.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const tracks = useMemo(
    () => Array.from(new Set(subjects.map((s) => s.track).filter(Boolean))).sort(),
    [subjects]
  );

  const filteredSubjects = useMemo(() => {
    const q = subjectSearch.trim().toLowerCase();
    return subjects.filter((s) => {
      if (trackFilter !== "ALL" && s.track !== trackFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.track.toLowerCase().includes(q) ||
        s.chapters.some((c) => c.title.toLowerCase().includes(q))
      );
    });
  }, [subjects, subjectSearch, trackFilter]);

  const selectedSubjectSet = useMemo(() => new Set(selectedSubjectIds), [selectedSubjectIds]);

  const toggleSubject = (id: string) => {
    if (selectedSubjectSet.has(id)) {
      setSelectedSubjectIds(selectedSubjectIds.filter((x) => x !== id));
    } else {
      setSelectedSubjectIds([...selectedSubjectIds, id]);
    }
  };

  const estimatedDaysCount = useMemo(() => {
    const picked = subjects.filter((s) => selectedSubjectSet.has(s.id));
    if (picked.length === 0) return 0;
    if (scheduleMode === "one_subject_per_day") return picked.length;
    return picked.reduce((acc, s) => acc + Math.max(1, s.chapters.length), 0);
  }, [subjects, selectedSubjectSet, scheduleMode]);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedInternIds.length === 0) {
      setErrorMsg("Select at least one intern or batch first.");
      return;
    }
    if (selectedSubjectIds.length === 0) {
      setErrorMsg("Select at least one course subject.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await internApiFetch<{ detail: string }>("/admin/courses/simple-assign", {
        method: "POST",
        body: JSON.stringify({
          intern_ids: selectedInternIds,
          subject_ids: selectedSubjectIds,
          start_date: startDate,
          schedule_mode: scheduleMode,
          skip_weekends: skipWeekends,
          unlock_chapters: unlockChapters,
          replace_existing: replaceExisting,
          start_time: startTime,
          end_time: endTime,
        }),
      });
      setSuccessMsg(res.detail || "Courses connected cleanly!");
      onChanged();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to assign courses.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-Navigation */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab("connect")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === "connect"
                ? "bg-[#6D28D9] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Rocket className="w-4 h-4" />
            <span>1-Click Course Connection</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("curriculum")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === "curriculum"
                ? "bg-[#6D28D9] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Settings2 className="w-4 h-4" />
            <span>Manage Course Subjects &amp; Chapters ({subjects.length})</span>
          </button>
        </div>

        <span className="text-xs text-slate-500">
          Pick interns &rarr; Pick subjects &rarr; Auto-mapped with dates cleanly.
        </span>
      </div>

      {subTab === "curriculum" ? (
        <AdminCurriculumTab
          onChanged={() => {
            load();
            onChanged();
          }}
        />
      ) : loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
        </div>
      ) : (
        <form onSubmit={handleAssign} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* STEP 1: Select 1 to 100+ Interns */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  1. Pick Interns / Batches
                </h3>
                <span className="text-[11px] font-semibold text-slate-500">
                  100+ scale ready
                </span>
              </div>
              <InternMultiPicker
                students={students}
                selectedIds={selectedInternIds}
                onChange={onSelectionChange}
                maxHeightClass="max-h-96"
                title="Target Interns"
              />
            </div>

            {/* STEP 2 & 3: Select Courses + Start Date */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#6D28D9]" />
                    <span>2. Select Course Subjects (Zero Manual Day Editing)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Selected subjects automatically expand across calendar dates from your Start Date.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedSubjectIds(
                        Array.from(new Set([...selectedSubjectIds, ...filteredSubjects.map((s) => s.id)]))
                      )
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-300 text-[11px] font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Select Visible ({filteredSubjects.length})
                  </button>
                  {selectedSubjectIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedSubjectIds([])}
                      className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear ({selectedSubjectIds.length})
                    </button>
                  )}
                </div>
              </div>

              {/* Filter Subjects */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-7 relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={subjectSearch}
                    onChange={(e) => setSubjectSearch(e.target.value)}
                    placeholder="Filter subjects (Python, NumPy, Flask, Excel...)"
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <div className="sm:col-span-5">
                  <select
                    value={trackFilter}
                    onChange={(e) => setTrackFilter(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="ALL">All Course Tracks</option>
                    {tracks.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Subject Grid */}
              <div className="max-h-64 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 pr-1">
                {filteredSubjects.map((subj) => {
                  const picked = selectedSubjectSet.has(subj.id);
                  return (
                    <label
                      key={subj.id}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-2.5 ${
                        picked
                          ? "border-[#6D28D9] bg-violet-50/70 ring-1 ring-violet-500/20"
                          : "border-slate-200 hover:border-violet-300 bg-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={picked}
                        onChange={() => toggleSubject(subj.id)}
                        className="mt-0.5 rounded border-slate-300"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {subj.title}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1">
                            <Layers className="w-3 h-3" /> {subj.chapters.length} chapters
                          </span>
                          <span>·</span>
                          <span>{subj.track}</span>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* Schedule Options */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  3. Schedule Dates &amp; Mapping
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Start Date
                    </label>
                    <div className="relative">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full pl-8 pr-2.5 py-1.5 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Mapping Style
                    </label>
                    <select
                      value={scheduleMode}
                      onChange={(e) =>
                        setScheduleMode(e.target.value as "auto_chapters" | "one_subject_per_day")
                      }
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      <option value="auto_chapters">1 Chapter / Day (Auto)</option>
                      <option value="one_subject_per_day">1 Subject / Day</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Daily Slot Start
                    </label>
                    <div className="relative">
                      <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full pl-8 pr-2 py-1.5 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Daily Slot End
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 pt-1">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={skipWeekends}
                      onChange={(e) => setSkipWeekends(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <span>Skip Weekends (Mon–Fri only)</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={unlockChapters}
                      onChange={(e) => setUnlockChapters(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <span>Unlock chapters immediately</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={replaceExisting}
                      onChange={(e) => setReplaceExisting(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <span>Replace existing schedule</span>
                  </label>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-700">
                    <strong>{selectedInternIds.length}</strong> intern(s) &middot;{" "}
                    <strong>{selectedSubjectIds.length}</strong> subject(s) &rarr;{" "}
                    <strong className="text-[#6D28D9]">{estimatedDaysCount} auto-mapped day(s)</strong>{" "}
                    starting <strong>{startDate}</strong>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      submitting || selectedInternIds.length === 0 || selectedSubjectIds.length === 0
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-45 text-white text-xs font-bold cursor-pointer shadow-xs"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Rocket className="w-4 h-4" />
                    )}
                    <span>Connect Courses Now</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
