"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  FolderKanban,
  Loader2,
  PanelRightClose,
  PanelRightOpen,
  Shield,
  Users,
  X,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { AdminCoursesConnectTab } from "@/components/intern/admin/AdminCoursesConnectTab";
import { AdminFoldersProjectsTab } from "@/components/intern/admin/AdminFoldersProjectsTab";
import { AdminInternsDirectoryTab } from "@/components/intern/admin/AdminInternsDirectoryTab";
import { AdminRecordsAndReviewsTab } from "@/components/intern/admin/AdminRecordsAndReviewsTab";
import { AdminSideInternPreview } from "@/components/intern/admin/AdminSideInternPreview";
import { AdminStudentWorkspaceTab } from "@/components/intern/admin/AdminStudentWorkspaceTab";
import { internApiFetch } from "@/lib/intern/api";
import type { AdminLmsOverviewResponse } from "@/types/internship";

type MainTab = "interns" | "courses" | "projects" | "records";

interface AdminOverviewResponse {
  metrics: {
    total_students: number;
    active_students: number;
    total_modules: number;
    total_steps: number;
    total_tasks: number;
    pending_step_submissions: number;
    pending_task_submissions: number;
    pending_project_submissions?: number;
    total_pending_reviews: number;
  };
}

function AdminConsoleContent() {
  const [mainTab, setMainTab] = useState<MainTab>("interns");
  const [selectedInternIds, setSelectedInternIds] = useState<string[]>([]);
  const [recordsSubTab, setRecordsSubTab] = useState<"records" | "approvals">("records");
  const [focusedRecordInternId, setFocusedRecordInternId] = useState<string | null>(null);
  const [plannerInternId, setPlannerInternId] = useState<string | null>(null);

  const [sidePreviewOpen, setSidePreviewOpen] = useState(false);
  const [sidePreviewInternId, setSidePreviewInternId] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [lmsOverview, setLmsOverview] = useState<AdminLmsOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);

  const loadOverview = useCallback(async () => {
    try {
      const [coreRes, lmsRes] = await Promise.all([
        internApiFetch<AdminOverviewResponse>("/admin/overview"),
        internApiFetch<AdminLmsOverviewResponse>("/admin/lms/overview"),
      ]);
      setOverview(coreRes);
      setLmsOverview(lmsRes);
    } catch {
      // Non-fatal
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const openSidePreviewFor = (internId?: string | null) => {
    setSidePreviewInternId(internId ?? "");
    setSidePreviewOpen(true);
  };

  const openInternRecord = (internId: string) => {
    setFocusedRecordInternId(internId);
    setRecordsSubTab("records");
    setMainTab("records");
  };

  const m = lmsOverview?.metrics;
  const totalPendingReviews =
    (m?.pending_project_reviews || 0) +
    (m?.pending_daily_submissions || 0) +
    (m?.pending_linkedin_reviews || 0) +
    (overview?.metrics.pending_step_submissions || 0);

  const mainTabs: Array<{
    id: MainTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | string;
  }> = [
    {
      id: "interns",
      label: "Interns (100+)",
      icon: Users,
      badge: selectedInternIds.length > 0 ? `${selectedInternIds.length} sel` : undefined,
    },
    { id: "courses", label: "Courses & Connect", icon: BookOpen },
    { id: "projects", label: "Projects & Folders", icon: FolderKanban },
    {
      id: "records",
      label: "Records & Approvals",
      icon: Calendar,
      badge: totalPendingReviews > 0 ? totalPendingReviews : undefined,
    },
  ];

  return (
    <div
      className={`intern-admin-clean ${
        sidePreviewOpen
          ? "max-w-[1680px] w-full mx-auto px-4 sm:px-6 py-6"
          : "max-w-7xl w-full mx-auto px-4 sm:px-6 py-7"
      }`}
    >
      <div className={sidePreviewOpen ? "grid grid-cols-1 xl:grid-cols-12 gap-6 items-start" : ""}>
        <div className={sidePreviewOpen ? "xl:col-span-7 space-y-6 min-w-0" : "space-y-6"}>
          {/* Clean Connected Admin Header */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                <Shield className="w-4 h-4" />
                <span>Internship Admin Console</span>
              </div>
              <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-slate-900">
                Cohort, Course &amp; Project Hub
              </h1>
              <p className="text-sm text-slate-600">
                Select interns or batches once, connect courses or folder-organized projects in 1 click, and inspect weekly/monthly dated records.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidePreviewOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    sidePreviewOpen
                      ? "bg-[#12131A] text-white"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                  }`}
                >
                  {sidePreviewOpen ? (
                    <>
                      <PanelRightClose className="w-4 h-4" />
                      <span>Close Side Intern View</span>
                    </>
                  ) : (
                    <>
                      <PanelRightOpen className="w-4 h-4" />
                      <span>Live Intern Side View</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {loadingOverview ? (
              <Loader2 className="w-6 h-6 animate-spin text-[#6D28D9]" />
            ) : m ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
                <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-semibold text-slate-500">Interns</div>
                  <div className="text-2xl font-bold text-slate-900 mt-0.5">{m.active_interns}</div>
                </div>
                <div className="px-4 py-3 rounded-xl bg-violet-50 border border-violet-200">
                  <div className="text-xs font-semibold text-[#6D28D9]">Projects</div>
                  <div className="text-2xl font-bold text-slate-900 mt-0.5">{m.total_projects}</div>
                </div>
                <div className="px-4 py-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-xs font-semibold text-amber-800">Pending Reviews</div>
                  <div className="text-2xl font-bold text-amber-900 mt-0.5">{totalPendingReviews}</div>
                </div>
                <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs font-semibold text-emerald-700">Approval Rate</div>
                  <div className="text-2xl font-bold text-emerald-900 mt-0.5">{m.completion_rate}%</div>
                </div>
              </div>
            ) : null}
          </section>

          {/* Connected 4-Tab Navigation */}
          <nav className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap gap-2">
            {mainTabs.map((tab) => {
              const Icon = tab.icon;
              const active = mainTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMainTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#6D28D9] text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        active ? "bg-white/20 text-white" : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* TAB 1: 100+ INTERNS DIRECTORY */}
          {mainTab === "interns" && (
            <AdminInternsDirectoryTab
              selectedInternIds={selectedInternIds}
              onSelectionChange={setSelectedInternIds}
              onChanged={loadOverview}
              onConnectCourseForSelected={() => setMainTab("courses")}
              onConnectProjectForSelected={() => setMainTab("projects")}
              onOpenInternRecord={openInternRecord}
              onOpenWorkspace={(sid) => setPlannerInternId(sid)}
              onPreviewIntern={(sid) => openSidePreviewFor(sid)}
            />
          )}

          {/* TAB 2: SIMPLE COURSES & 1-CLICK CONNECTION */}
          {mainTab === "courses" && (
            <AdminCoursesConnectTab
              selectedInternIds={selectedInternIds}
              onSelectionChange={setSelectedInternIds}
              onChanged={loadOverview}
            />
          )}

          {/* TAB 3: PROJECT FOLDERS -> PROJECTS -> CONNECT */}
          {mainTab === "projects" && (
            <AdminFoldersProjectsTab
              selectedInternIds={selectedInternIds}
              onSelectionChange={setSelectedInternIds}
              onChanged={loadOverview}
            />
          )}

          {/* TAB 4: WEEKLY & MONTHLY DATED RECORDS + APPROVALS */}
          {mainTab === "records" && (
            <AdminRecordsAndReviewsTab
              initialSubTab={recordsSubTab}
              initialInternId={focusedRecordInternId}
              pendingCounts={{
                project: m?.pending_project_reviews || 0,
                daily: m?.pending_daily_submissions || 0,
                linkedin: m?.pending_linkedin_reviews || 0,
                steps: overview?.metrics.pending_step_submissions || 0,
              }}
              onChanged={loadOverview}
            />
          )}
        </div>

        {/* Sticky Right Side Intern Preview */}
        {sidePreviewOpen && (
          <div className="xl:col-span-5 min-w-0">
            <AdminSideInternPreview
              students={lmsOverview?.filters.students || []}
              initialInternId={sidePreviewInternId}
              onInternCreated={loadOverview}
              onClose={() => setSidePreviewOpen(false)}
            />
          </div>
        )}
      </div>

      {/* Individual Day-Wise Planner Modal (Optional Manual Override) */}
      {plannerInternId && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setPlannerInternId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF9F7] rounded-2xl border border-slate-200 max-w-6xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Individual Day-Wise Schedule Override
              </h3>
              <button
                type="button"
                onClick={() => setPlannerInternId(null)}
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <AdminStudentWorkspaceTab
              initialStudentId={plannerInternId}
              initialSubTab="planner"
              onChanged={loadOverview}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function InternAdminDashboardPage() {
  return (
    <InternShell requiredRole="admin" fullBleed>
      {() => <AdminConsoleContent />}
    </InternShell>
  );
}
