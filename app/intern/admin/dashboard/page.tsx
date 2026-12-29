"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Code2,
  FolderKanban,
  Layers,
  Loader2,
  PanelRightClose,
  PanelRightOpen,
  Rocket,
  Share2,
  Shield,
  Users,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { AdminCurriculumTab } from "@/components/intern/admin/AdminCurriculumTab";
import { AdminCodingProblemsTab } from "@/components/intern/admin/AdminCodingProblemsTab";
import { AdminDailyAndLinkedInReviewsTab } from "@/components/intern/admin/AdminDailyAndLinkedInReviewsTab";
import { AdminProjectsTab } from "@/components/intern/admin/AdminProjectsTab";
import { AdminQuickAssignTab } from "@/components/intern/admin/AdminQuickAssignTab";
import { AdminSideInternPreview } from "@/components/intern/admin/AdminSideInternPreview";
import { AdminStacksAndLibraryTab } from "@/components/intern/admin/AdminStacksAndLibraryTab";
import { AdminStudentsTab } from "@/components/intern/admin/AdminStudentsTab";
import { AdminStudentWorkspaceTab } from "@/components/intern/admin/AdminStudentWorkspaceTab";
import { AdminSubmissionsTab } from "@/components/intern/admin/AdminSubmissionsTab";
import { AdminTasksAndPointsTab } from "@/components/intern/admin/AdminTasksAndPointsTab";
import { internApiFetch } from "@/lib/intern/api";
import type { AdminLmsOverviewResponse } from "@/types/internship";

type MainTab = "review" | "assign" | "projects" | "students" | "libraries";
type ReviewSubTab = "project_days" | "daily_work" | "linkedin" | "steps";
type LibrarySubTab = "stacks" | "problems" | "planner" | "curriculum" | "reports" | "leaderboard";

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
  const [mainTab, setMainTab] = useState<MainTab>("review");
  const [reviewSub, setReviewSub] = useState<ReviewSubTab>("project_days");
  const [librarySub, setLibrarySub] = useState<LibrarySubTab>("stacks");
  const [workspaceStudentId, setWorkspaceStudentId] = useState<string | null>(null);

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

  const openStudentWorkspace = (studentId: string) => {
    setWorkspaceStudentId(studentId);
    setMainTab("libraries");
    setLibrarySub("planner");
  };

  const openSidePreviewFor = (internId?: string | null) => {
    setSidePreviewInternId(internId ?? "");
    setSidePreviewOpen(true);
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
    badge?: number;
  }> = [
    { id: "review", label: "Review Work", icon: ClipboardCheck, badge: totalPendingReviews },
    { id: "assign", label: "Quick Assign", icon: Rocket },
    { id: "projects", label: "Projects & Locks", icon: FolderKanban },
    { id: "students", label: "Students", icon: Users },
    { id: "libraries", label: "Libraries & Setup", icon: Layers },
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
          {/* Clean Simple Admin Header */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                <Shield className="w-4 h-4" />
                <span>Admin Control Panel</span>
              </div>
              <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-slate-900">
                Internship Management
              </h1>
              <p className="text-sm text-slate-600">
                Assign days & content once in Quick Assign, then review and unlock progress here.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidePreviewOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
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
                      <span>Open Intern View on Side</span>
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
                <div className="px-4 py-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-xs font-semibold text-amber-800">To Review</div>
                  <div className="text-2xl font-bold text-amber-900 mt-0.5">{totalPendingReviews}</div>
                </div>
                <div className="px-4 py-3 rounded-xl bg-violet-50 border border-violet-200">
                  <div className="text-xs font-semibold text-[#6D28D9]">Projects</div>
                  <div className="text-2xl font-bold text-slate-900 mt-0.5">{m.total_projects}</div>
                </div>
                <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs font-semibold text-emerald-700">Approved</div>
                  <div className="text-2xl font-bold text-emerald-900 mt-0.5">{m.completion_rate}%</div>
                </div>
              </div>
            ) : null}
          </section>

          {/* Clean 5-Tab Bar with Large Fonts */}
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
                  {typeof tab.badge === "number" && tab.badge > 0 && (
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

          {/* TAB 1: REVIEW WORK (DEFAULT) */}
          {mainTab === "review" && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap gap-2">
                {[
                  {
                    id: "project_days" as const,
                    label: "Project Day Submissions",
                    icon: FolderKanban,
                    count: m?.pending_project_reviews,
                  },
                  {
                    id: "daily_work" as const,
                    label: "Daily Screenshots",
                    icon: ClipboardCheck,
                    count: m?.pending_daily_submissions,
                  },
                  {
                    id: "linkedin" as const,
                    label: "LinkedIn Posts",
                    icon: Share2,
                    count: m?.pending_linkedin_reviews,
                  },
                  {
                    id: "steps" as const,
                    label: "Practice Step Proofs",
                    icon: BookOpen,
                    count: overview?.metrics.pending_step_submissions,
                  },
                ].map((sub) => {
                  const Icon = sub.icon;
                  const active = reviewSub === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setReviewSub(sub.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                        active ? "bg-[#12131A] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{sub.label}</span>
                      {typeof sub.count === "number" && sub.count > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-bold">
                          {sub.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {reviewSub === "project_days" && (
                <AdminProjectsTab initialSubView="reviews" onChanged={loadOverview} />
              )}
              {reviewSub === "daily_work" && (
                <AdminDailyAndLinkedInReviewsTab mode="daily" onChanged={loadOverview} />
              )}
              {reviewSub === "linkedin" && (
                <AdminDailyAndLinkedInReviewsTab mode="linkedin" onChanged={loadOverview} />
              )}
              {reviewSub === "steps" && <AdminSubmissionsTab onChanged={loadOverview} />}
            </div>
          )}

          {/* TAB 2: QUICK ASSIGN (N DAYS + CONTENT) */}
          {mainTab === "assign" && (
            <AdminQuickAssignTab
              onChanged={loadOverview}
              onDoneGoToReview={() => {
                setMainTab("review");
                setReviewSub("project_days");
              }}
            />
          )}

          {/* TAB 3: PROJECTS & SESSION LOCKS */}
          {mainTab === "projects" && (
            <AdminProjectsTab initialSubView="projects" onChanged={loadOverview} />
          )}

          {/* TAB 4: STUDENTS */}
          {mainTab === "students" && (
            <AdminStudentsTab
              onChanged={loadOverview}
              onOpenWorkspace={(sid) => openStudentWorkspace(sid)}
              onPreviewIntern={(sid) => openSidePreviewFor(sid)}
            />
          )}

          {/* TAB 5: LIBRARIES & SETUP (CONSOLIDATED CLEANLY) */}
          {mainTab === "libraries" && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap gap-2">
                {[
                  { id: "stacks" as const, label: "Stacks & Learning", icon: Layers },
                  { id: "problems" as const, label: "Coding Problems", icon: Code2 },
                  { id: "planner" as const, label: "Student 360° & Day Planner", icon: Calendar },
                  { id: "curriculum" as const, label: "Practice Modules", icon: BookOpen },
                  { id: "reports" as const, label: "Reports", icon: BarChart3 },
                  { id: "leaderboard" as const, label: "Points & Leaderboard", icon: Shield },
                ].map((sub) => {
                  const Icon = sub.icon;
                  const active = librarySub === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setLibrarySub(sub.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                        active ? "bg-[#12131A] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{sub.label}</span>
                    </button>
                  );
                })}
              </div>

              {librarySub === "stacks" && (
                <AdminStacksAndLibraryTab initialSection="stacks" onChanged={loadOverview} />
              )}
              {librarySub === "problems" && <AdminCodingProblemsTab onChanged={loadOverview} />}
              {librarySub === "planner" && (
                <AdminStudentWorkspaceTab
                  initialStudentId={workspaceStudentId}
                  initialSubTab="planner"
                  onChanged={loadOverview}
                />
              )}
              {librarySub === "curriculum" && <AdminCurriculumTab onChanged={loadOverview} />}
              {librarySub === "reports" && (
                <AdminDailyAndLinkedInReviewsTab
                  mode="reports"
                  onOpenStudentWorkspace={(sid) => openStudentWorkspace(sid)}
                  onChanged={loadOverview}
                />
              )}
              {librarySub === "leaderboard" && <AdminTasksAndPointsTab onChanged={loadOverview} />}
            </div>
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
