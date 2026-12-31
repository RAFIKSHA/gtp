"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Download,
  ExternalLink,
  FolderKanban,
  Loader2,
  Search,
  Share2,
  X,
} from "lucide-react";
import { internApiFetch } from "@/lib/intern/api";
import type {
  AdminInternRecordsResponse,
  AdminStudentRecordsDetailResponse,
  InternRecordSummaryRow,
} from "@/types/internship";
import { AdminDailyAndLinkedInReviewsTab } from "./AdminDailyAndLinkedInReviewsTab";
import { AdminProjectsTab } from "./AdminProjectsTab";
import { AdminSubmissionsTab } from "./AdminSubmissionsTab";

interface AdminRecordsAndReviewsTabProps {
  initialSubTab?: "records" | "approvals";
  initialInternId?: string | null;
  pendingCounts?: {
    project: number;
    daily: number;
    linkedin: number;
    steps: number;
  };
  onChanged: () => void;
}

function shiftDateIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

function shiftMonthIso(monthIso: string, deltaMonths: number): string {
  const [y, m] = monthIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1 + deltaMonths, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}`;
}

function formatReadableDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function statusPillClass(status: string): string {
  switch (status) {
    case "approved":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "rejected":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "resubmission_required":
    case "changes_requested":
      return "bg-orange-50 text-orange-800 border-orange-200";
    default:
      return "bg-amber-50 text-amber-800 border-amber-200";
  }
}

export function AdminRecordsAndReviewsTab({
  initialSubTab = "records",
  initialInternId = null,
  pendingCounts,
  onChanged,
}: AdminRecordsAndReviewsTabProps) {
  const [mainSubTab, setMainSubTab] = useState<"records" | "approvals">(initialSubTab);
  const [reviewSub, setReviewSub] = useState<"project_days" | "daily_work" | "linkedin" | "steps">(
    "project_days"
  );

  // Weekly / Monthly / Custom Period Controls
  const todayIso = new Date().toISOString().slice(0, 10);
  const [period, setPeriod] = useState<"weekly" | "monthly" | "custom">("weekly");
  const [anchorDate, setAnchorDate] = useState<string>(todayIso);
  const [monthValue, setMonthValue] = useState<string>(todayIso.slice(0, 7));
  const [customStart, setCustomStart] = useState<string>(shiftDateIso(todayIso, -6));
  const [customEnd, setCustomEnd] = useState<string>(todayIso);

  // 100+ Filter + Pagination
  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("ALL");
  const [trackFilter, setTrackFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [cohortData, setCohortData] = useState<AdminInternRecordsResponse | null>(null);
  const [loadingCohort, setLoadingCohort] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Selected Intern Date-by-Date Drawer/Panel
  const [selectedInternId, setSelectedInternId] = useState<string | null>(initialInternId);
  const [studentDetail, setStudentDetail] = useState<AdminStudentRecordsDetailResponse | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [hideEmptyDates, setHideEmptyDates] = useState(false);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  useEffect(() => {
    setMainSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (initialInternId) {
      setSelectedInternId(initialInternId);
      setMainSubTab("records");
    }
  }, [initialInternId]);

  const buildPeriodQuery = useCallback(() => {
    const qs = new URLSearchParams();
    qs.set("period", period);
    if (period === "weekly") {
      qs.set("anchor_date", anchorDate);
    } else if (period === "monthly") {
      qs.set("month", monthValue);
    } else {
      qs.set("start_date", customStart);
      qs.set("end_date", customEnd);
    }
    return qs;
  }, [period, anchorDate, monthValue, customStart, customEnd]);

  const loadCohort = useCallback(async () => {
    setLoadingCohort(true);
    try {
      const qs = buildPeriodQuery();
      if (batchFilter !== "ALL") qs.set("batch", batchFilter);
      if (trackFilter !== "ALL") qs.set("track", trackFilter);
      const res = await internApiFetch<AdminInternRecordsResponse>(
        `/admin/intern-records?${qs.toString()}`
      );
      setCohortData(res);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load weekly/monthly records.");
    } finally {
      setLoadingCohort(false);
    }
  }, [buildPeriodQuery, batchFilter, trackFilter]);

  const loadInternDetail = useCallback(
    async (sid: string) => {
      setLoadingDetail(true);
      try {
        const qs = buildPeriodQuery();
        const res = await internApiFetch<AdminStudentRecordsDetailResponse>(
          `/admin/students/${sid}/records?${qs.toString()}`
        );
        setStudentDetail(res);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Failed to load intern dated timeline.");
      } finally {
        setLoadingDetail(false);
      }
    },
    [buildPeriodQuery]
  );

  useEffect(() => {
    if (mainSubTab === "records") {
      loadCohort();
    }
  }, [mainSubTab, loadCohort]);

  useEffect(() => {
    if (mainSubTab === "records" && selectedInternId) {
      loadInternDetail(selectedInternId);
    } else {
      setStudentDetail(null);
    }
  }, [mainSubTab, selectedInternId, loadInternDetail]);

  const filteredRecords = useMemo(() => {
    const rows = cohortData?.records || [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.full_name.toLowerCase().includes(q) ||
        r.username.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.batch.toLowerCase().includes(q)
    );
  }, [cohortData, search]);

  useEffect(() => {
    setPage(1);
  }, [search, batchFilter, trackFilter, period, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRecords = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, safePage, pageSize]);

  const handleStepPeriod = (dir: -1 | 1) => {
    if (period === "weekly") {
      setAnchorDate((prev) => shiftDateIso(prev, dir * 7));
    } else if (period === "monthly") {
      setMonthValue((prev) => shiftMonthIso(prev, dir));
    } else {
      setCustomStart((prev) => shiftDateIso(prev, dir * 7));
      setCustomEnd((prev) => shiftDateIso(prev, dir * 7));
    }
  };

  const handleExportCsv = () => {
    if (!cohortData) return;
    const headers = [
      "Intern Name",
      "Username",
      "Email",
      "Batch",
      "Track",
      "Period Start",
      "Period End",
      "Active Days",
      "Scheduled Days",
      "Daily Approved",
      "Daily Total",
      "Project Approved",
      "Project Total",
      "Practice Steps Approved",
      "LinkedIn Posts",
      "Points Earned In Period",
      "Total Points",
    ];
    const escapeCsv = (val: unknown) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredRecords.map((r: InternRecordSummaryRow) => [
      r.full_name,
      r.username,
      r.email,
      r.batch,
      r.track,
      cohortData.start_date,
      cohortData.end_date,
      r.period_summary.active_dates_count,
      r.period_summary.scheduled_days,
      r.period_summary.daily_approved,
      r.period_summary.daily_total,
      r.period_summary.project_approved,
      r.period_summary.project_total,
      r.period_summary.step_approved,
      r.period_summary.linkedin_count,
      r.period_summary.points_earned,
      r.total_points,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `intern-records-${cohortData.period}-${cohortData.start_date}-to-${cohortData.end_date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const visibleDetailDays = useMemo(() => {
    const days = studentDetail?.days || [];
    if (!hideEmptyDates) return days;
    return days.filter(
      (d) =>
        d.scheduled.length > 0 ||
        d.daily_submissions.length > 0 ||
        d.project_submissions.length > 0 ||
        d.step_submissions.length > 0 ||
        d.linkedin_submissions.length > 0 ||
        d.points_transactions.length > 0
    );
  }, [studentDetail, hideEmptyDates]);

  const totalPendingAll =
    (pendingCounts?.project || 0) +
    (pendingCounts?.daily || 0) +
    (pendingCounts?.linkedin || 0) +
    (pendingCounts?.steps || 0);

  return (
    <div className="space-y-5">
      {/* Sub-navigation: Weekly/Monthly Records vs Pending Reviews */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMainSubTab("records")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              mainSubTab === "records"
                ? "bg-[#6D28D9] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Weekly &amp; Monthly Records (With Dates)</span>
          </button>
          <button
            type="button"
            onClick={() => setMainSubTab("approvals")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              mainSubTab === "approvals"
                ? "bg-[#6D28D9] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Approvals Queue</span>
            {totalPendingAll > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-bold">
                {totalPendingAll}
              </span>
            )}
          </button>
        </div>

        {mainSubTab === "records" && cohortData && (
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV ({filteredRecords.length})</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}

      {mainSubTab === "approvals" ? (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap gap-2">
            {[
              {
                id: "project_days" as const,
                label: "Project Day Submissions",
                icon: FolderKanban,
                count: pendingCounts?.project,
              },
              {
                id: "daily_work" as const,
                label: "Daily Screenshots",
                icon: ClipboardCheck,
                count: pendingCounts?.daily,
              },
              {
                id: "linkedin" as const,
                label: "LinkedIn Posts",
                icon: Share2,
                count: pendingCounts?.linkedin,
              },
              {
                id: "steps" as const,
                label: "Practice Step Proofs",
                icon: BookOpen,
                count: pendingCounts?.steps,
              },
            ].map((sub) => {
              const Icon = sub.icon;
              const active = reviewSub === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setReviewSub(sub.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    active ? "bg-[#12131A] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{sub.label}</span>
                  {typeof sub.count === "number" && sub.count > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-bold">
                      {sub.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {reviewSub === "project_days" && (
            <AdminProjectsTab initialSubView="reviews" onChanged={onChanged} />
          )}
          {reviewSub === "daily_work" && (
            <AdminDailyAndLinkedInReviewsTab mode="daily" onChanged={onChanged} />
          )}
          {reviewSub === "linkedin" && (
            <AdminDailyAndLinkedInReviewsTab mode="linkedin" onChanged={onChanged} />
          )}
          {reviewSub === "steps" && <AdminSubmissionsTab onChanged={onChanged} />}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Period Selector & Filters Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Period Mode Buttons */}
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                {(["weekly", "monthly", "custom"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      period === p
                        ? "bg-white text-[#6D28D9] shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Navigator & Pickers */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStepPeriod(-1)}
                  className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 cursor-pointer"
                  title="Previous period"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {period === "weekly" && (
                  <input
                    type="date"
                    value={anchorDate}
                    onChange={(e) => setAnchorDate(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                )}
                {period === "monthly" && (
                  <input
                    type="month"
                    value={monthValue}
                    onChange={(e) => setMonthValue(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                )}
                {period === "custom" && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="date"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                    <span className="text-xs text-slate-400">to</span>
                    <input
                      type="date"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleStepPeriod(1)}
                  className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 cursor-pointer"
                  title="Next period"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAnchorDate(todayIso);
                    setMonthValue(todayIso.slice(0, 7));
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Current
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-700">
                Showing Period:{" "}
                <span className="text-[#6D28D9]">
                  {cohortData
                    ? `${formatReadableDate(cohortData.start_date)} – ${formatReadableDate(
                        cohortData.end_date
                      )}`
                    : "..."}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter intern..."
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <select
                  value={batchFilter}
                  onChange={(e) => setBatchFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="ALL">All Batches</option>
                  {(cohortData?.filters.batches || []).map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <select
                  value={trackFilter}
                  onChange={(e) => setTrackFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="ALL">All Tracks</option>
                  {(cohortData?.filters.tracks || []).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Selected Intern Date-by-Date Record Sheet */}
          {selectedInternId && (
            <div className="bg-white rounded-2xl border-2 border-[#6D28D9]/30 overflow-hidden shadow-xs">
              {loadingDetail ? (
                <div className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
                  <span>Loading day-by-day dated record...</span>
                </div>
              ) : studentDetail ? (
                <div>
                  <div className="px-5 py-4 bg-violet-50/70 border-b border-violet-200 flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">
                          {studentDetail.intern.full_name}
                        </h3>
                        <span className="text-xs text-slate-500">
                          @{studentDetail.intern.username} &middot; {studentDetail.intern.batch}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        Dated Record:{" "}
                        <strong>
                          {formatReadableDate(studentDetail.start_date)} –{" "}
                          {formatReadableDate(studentDetail.end_date)}
                        </strong>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {studentDetail.assigned_subjects.map((s) => (
                          <span
                            key={s.subject_id}
                            className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-semibold"
                          >
                            Course: {s.title}
                          </span>
                        ))}
                        {studentDetail.assigned_projects.map((p) => (
                          <span
                            key={p.assignment_id}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold"
                          >
                            Project{p.folder_name ? ` (${p.folder_name})` : ""}: {p.project_name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={hideEmptyDates}
                          onChange={(e) => setHideEmptyDates(e.target.checked)}
                          className="rounded border-slate-300"
                        />
                        <span>Only Active Dates</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setSelectedInternId(null)}
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
                        title="Close dated sheet"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Totals Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs">
                    <div>
                      <span className="text-slate-500">Scheduled</span>
                      <div className="font-bold text-slate-900">
                        {studentDetail.totals.scheduled_days} days
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">Daily Logs</span>
                      <div className="font-bold text-slate-900">
                        {studentDetail.totals.daily_submissions}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">Projects</span>
                      <div className="font-bold text-slate-900">
                        {studentDetail.totals.project_submissions}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">Steps</span>
                      <div className="font-bold text-slate-900">
                        {studentDetail.totals.step_submissions}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">LinkedIn</span>
                      <div className="font-bold text-slate-900">
                        {studentDetail.totals.linkedin_submissions}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">Points Earned</span>
                      <div className="font-bold text-[#6D28D9]">
                        +{studentDetail.totals.points_earned} pts
                      </div>
                    </div>
                  </div>

                  {/* Date-by-Date Table */}
                  <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
                    {visibleDetailDays.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">
                        No activity recorded in this date range.
                      </div>
                    ) : (
                      visibleDetailDays.map((day) => {
                        const hasActivity =
                          day.scheduled.length > 0 ||
                          day.daily_submissions.length > 0 ||
                          day.project_submissions.length > 0 ||
                          day.step_submissions.length > 0 ||
                          day.linkedin_submissions.length > 0 ||
                          day.points_transactions.length > 0;

                        return (
                          <div
                            key={day.date}
                            className={`px-5 py-3 flex flex-col md:flex-row md:items-start gap-3 text-xs ${
                              day.is_today ? "bg-violet-50/40" : ""
                            }`}
                          >
                            <div className="w-36 shrink-0">
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <span>{formatReadableDate(day.date)}</span>
                                {day.is_today && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#6D28D9] text-white text-[10px]">
                                    Today
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {day.weekday}
                                {day.day_points !== 0 && (
                                  <span className="ml-2 font-bold text-emerald-700">
                                    +{day.day_points} pts
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex-1 space-y-2">
                              {!hasActivity && (
                                <span className="text-slate-400 italic">
                                  No scheduled sessions or submissions on this date.
                                </span>
                              )}

                              {day.scheduled.map((sc, i) => (
                                <div
                                  key={i}
                                  className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                                >
                                  <div>
                                    <span className="font-bold text-slate-800">
                                      Scheduled (Day {sc.day_number}):
                                    </span>{" "}
                                    <span>{sc.title}</span>
                                    {sc.chapters.length > 0 && (
                                      <span className="text-slate-500">
                                        {" "}
                                        &middot; {sc.chapters.join(", ")}
                                      </span>
                                    )}
                                  </div>
                                  {(sc.start_time || sc.end_time) && (
                                    <span className="text-[11px] font-mono text-slate-500">
                                      {sc.start_time}–{sc.end_time}
                                    </span>
                                  )}
                                </div>
                              ))}

                              {day.daily_submissions.map((ds) => (
                                <div
                                  key={ds.id}
                                  className="p-2.5 rounded-lg bg-white border border-slate-200 flex flex-wrap items-start justify-between gap-3"
                                >
                                  <div className="space-y-1 flex-1 min-w-[200px]">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-slate-800">
                                        Daily Log (Day {ds.day_number})
                                      </span>
                                      <span
                                        className={`px-2 py-0.5 rounded border text-[10px] font-semibold capitalize ${statusPillClass(
                                          ds.status
                                        )}`}
                                      >
                                        {ds.status.replace("_", " ")}
                                      </span>
                                    </div>
                                    <p className="text-slate-600">{ds.learning_summary}</p>
                                  </div>
                                  {ds.screenshot_url && (
                                    <button
                                      type="button"
                                      onClick={() => setPreviewImg(ds.screenshot_url)}
                                      className="text-[11px] font-semibold text-[#6D28D9] hover:underline cursor-pointer shrink-0"
                                    >
                                      View Screenshot
                                    </button>
                                  )}
                                </div>
                              ))}

                              {day.project_submissions.map((ps) => (
                                <div
                                  key={ps.id}
                                  className="p-2.5 rounded-lg bg-emerald-50/40 border border-emerald-200 flex flex-wrap items-start justify-between gap-3"
                                >
                                  <div className="space-y-1 flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-slate-900">
                                        Project: {ps.project_name} (Day {ps.day_number} &middot;{" "}
                                        {ps.task_title})
                                      </span>
                                      <span
                                        className={`px-2 py-0.5 rounded border text-[10px] font-semibold capitalize ${statusPillClass(
                                          ps.status
                                        )}`}
                                      >
                                        {ps.status.replace("_", " ")}
                                      </span>
                                    </div>
                                    <p className="text-slate-600">{ps.work_summary}</p>
                                  </div>
                                  {ps.attachments.length > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => setPreviewImg(ps.attachments[0])}
                                      className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer shrink-0"
                                    >
                                      Attachment ({ps.attachments.length})
                                    </button>
                                  )}
                                </div>
                              ))}

                              {day.step_submissions.map((ss) => (
                                <div
                                  key={ss.id}
                                  className="p-2 rounded-lg bg-blue-50/40 border border-blue-200 flex flex-wrap items-center justify-between gap-2"
                                >
                                  <div>
                                    <span className="font-bold text-slate-800">
                                      Practice Proof:
                                    </span>{" "}
                                    {ss.module_title} / {ss.step_title}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`px-2 py-0.5 rounded border text-[10px] font-semibold capitalize ${statusPillClass(
                                        ss.status
                                      )}`}
                                    >
                                      {ss.status}
                                    </span>
                                    {ss.screenshot_url && (
                                      <button
                                        type="button"
                                        onClick={() => setPreviewImg(ss.screenshot_url)}
                                        className="text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
                                      >
                                        Proof
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}

                              {day.linkedin_submissions.map((ls) => (
                                <div
                                  key={ls.id}
                                  className="p-2 rounded-lg bg-indigo-50/40 border border-indigo-200 flex flex-wrap items-center justify-between gap-2"
                                >
                                  <span className="font-semibold text-slate-800">
                                    LinkedIn Post (Day {ls.day_number})
                                  </span>
                                  <a
                                    href={ls.post_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 hover:underline"
                                  >
                                    <ExternalLink className="w-3 h-3" /> Open Post
                                  </a>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Cohort Weekly / Monthly Summary Table (100+ Interns Scale) */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                All Interns Summary ({filteredRecords.length}) &mdash; Click any intern for full
                date-by-date record
              </h3>
            </div>

            {loadingCohort ? (
              <div className="p-10 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
              </div>
            ) : pagedRecords.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No interns match your filter.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Intern</th>
                        <th className="px-3 py-3">Batch / Track</th>
                        <th className="px-3 py-3">Active Dates</th>
                        <th className="px-3 py-3">Scheduled</th>
                        <th className="px-3 py-3">Daily Logs</th>
                        <th className="px-3 py-3">Project Work</th>
                        <th className="px-3 py-3">Steps</th>
                        <th className="px-3 py-3">Period Pts</th>
                        <th className="px-4 py-3 text-right">Dated Log</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pagedRecords.map((row) => {
                        const isSelected = selectedInternId === row.intern_id;
                        const s = row.period_summary;
                        return (
                          <tr
                            key={row.intern_id}
                            onClick={() => setSelectedInternId(row.intern_id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? "bg-violet-50/70" : "hover:bg-slate-50"
                            }`}
                          >
                            <td className="px-4 py-2.5">
                              <div className="font-bold text-slate-900">{row.full_name}</div>
                              <div className="text-[11px] text-slate-500">@{row.username}</div>
                            </td>
                            <td className="px-3 py-2.5">
                              <div className="font-semibold text-slate-700">{row.batch || "—"}</div>
                              <div className="text-[11px] text-slate-500">{row.track}</div>
                            </td>
                            <td className="px-3 py-2.5 font-semibold text-slate-800">
                              {s.active_dates_count} day(s)
                              {s.last_active_date && (
                                <div className="text-[10px] text-slate-400">
                                  Last: {formatReadableDate(s.last_active_date)}
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-2.5">{s.scheduled_days} days</td>
                            <td className="px-3 py-2.5">
                              <span className="font-semibold text-emerald-700">
                                {s.daily_approved}
                              </span>{" "}
                              / {s.daily_total}
                            </td>
                            <td className="px-3 py-2.5">
                              <span className="font-semibold text-emerald-700">
                                {s.project_approved}
                              </span>{" "}
                              / {s.project_total}
                            </td>
                            <td className="px-3 py-2.5">
                              {s.step_approved} / {s.step_total}
                            </td>
                            <td className="px-3 py-2.5 font-bold text-[#6D28D9]">
                              +{s.points_earned}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedInternId(row.intern_id);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#6D28D9] text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Open Dates
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <span>
                      Showing {(safePage - 1) * pageSize + 1}–
                      {Math.min(safePage * pageSize, filteredRecords.length)} of{" "}
                      <strong>{filteredRecords.length}</strong>
                    </span>
                    <select
                      value={pageSize}
                      onChange={(e) => setPageSize(Number(e.target.value))}
                      className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                    >
                      <option value={25}>25 / page</option>
                      <option value={50}>50 / page</option>
                      <option value={100}>100 / page</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="p-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-45 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="px-2 font-semibold">
                      Page {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="p-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-45 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {previewImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewImg(null)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewImg(null)}
              className="absolute -top-10 right-0 text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={previewImg}
              alt="Submission screenshot preview"
              className="w-full max-h-[82vh] object-contain rounded-xl bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
