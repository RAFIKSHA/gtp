"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  Code2,
  FolderKanban,
  Layers,
  LayoutDashboard,
  Loader2,
  PanelRightClose,
  PanelRightOpen,
  Share2,
  Shield,
  UserCheck,
  Users,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { AdminCurriculumTab } from "@/components/intern/admin/AdminCurriculumTab";
import { AdminCodingProblemsTab } from "@/components/intern/admin/AdminCodingProblemsTab";
import { AdminDailyAndLinkedInReviewsTab } from "@/components/intern/admin/AdminDailyAndLinkedInReviewsTab";
import { AdminProjectsTab } from "@/components/intern/admin/AdminProjectsTab";
import { AdminSideInternPreview } from "@/components/intern/admin/AdminSideInternPreview";
import { AdminStacksAndLibraryTab } from "@/components/intern/admin/AdminStacksAndLibraryTab";
import { AdminStudentsTab } from "@/components/intern/admin/AdminStudentsTab";
import { AdminStudentWorkspaceTab } from "@/components/intern/admin/AdminStudentWorkspaceTab";
import { AdminSubmissionsTab } from "@/components/intern/admin/AdminSubmissionsTab";
import { AdminTasksAndPointsTab } from "@/components/intern/admin/AdminTasksAndPointsTab";
import { internApiFetch } from "@/lib/intern/api";
import type { AdminLmsOverviewResponse } from "@/types/internship";

type AdminSectionId =
  | "dashboard"
  | "students"
  | "stacks"
  | "learning"
  | "projects"
  | "problems"
  | "student_workspace"
  | "planner"
  | "daily_submissions"
  | "project_reviews"
  | "linkedin_reviews"
  | "reports"
  | "practice_modules"
  | "legacy_tasks";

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
  const [activeSection, setActiveSection] = useState<AdminSectionId>("dashboard");
  const [workspaceStudentId, setWorkspaceStudentId] = useState<string | null>(null);
  const [sidePreviewOpen, setSidePreviewOpen] = useState(false);
  const [sidePreviewInternId, setSidePreviewInternId] = useState<string | null>(null);
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [lmsOverview, setLmsOverview] = useState<AdminLmsOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);

  // Dashboard filters
  const [filterStackId, setFilterStackId] = useState("");
  const [filterStudentId, setFilterStudentId] = useState("");
  const [filterBatch, setFilterBatch] = useState("");
  const [filterDay, setFilterDay] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const loadOverview = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (filterStackId) qs.set("stack_id", filterStackId);
      if (filterStudentId) qs.set("student_id", filterStudentId);
      if (filterBatch) qs.set("batch", filterBatch);
      if (filterDay) qs.set("day_number", filterDay);
      if (filterStatus && filterStatus !== "all") qs.set("status", filterStatus);
      const query = qs.toString() ? `?${qs.toString()}` : "";

      const [coreRes, lmsRes] = await Promise.all([
        internApiFetch<AdminOverviewResponse>("/admin/overview"),
        internApiFetch<AdminLmsOverviewResponse>(`/admin/lms/overview${query}`),
      ]);
      setOverview(coreRes);
      setLmsOverview(lmsRes);
    } catch {
      // Non-fatal
    } finally {
      setLoadingOverview(false);
    }
  }, [filterStackId, filterStudentId, filterBatch, filterDay, filterStatus]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const openStudentWorkspace = (studentId: string, sub: "student_workspace" | "planner" = "student_workspace") => {
    setWorkspaceStudentId(studentId);
    setActiveSection(sub);
  };

  const openSidePreviewFor = (internId?: string | null) => {
    setSidePreviewInternId(internId ?? "");
    setSidePreviewOpen(true);
  };

  const navGroups: Array<{
    group: string;
    items: Array<{ id: AdminSectionId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }>;
  }> = [
    {
      group: "Control Center",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "students", label: "Students & Credentials", icon: Users },
        { id: "student_workspace", label: "Student Assignments", icon: UserCheck },
        { id: "planner", label: "Day-Wise Planner", icon: Calendar },
      ],
    },
    {
      group: "Content & Banks",
      items: [
        { id: "stacks", label: "Technology Stacks", icon: Layers },
        { id: "learning", label: "Learning Library", icon: BookOpen },
        { id: "projects", label: "Project Repository", icon: FolderKanban },
        { id: "problems", label: "Daily Coding Problems", icon: Code2 },
        { id: "practice_modules", label: "Practice Modules & Steps", icon: CheckSquare },
      ],
    },
    {
      group: "Reviews & Analytics",
      items: [
        {
          id: "daily_submissions",
          label: "Daily Submissions",
          icon: ClipboardCheck,
          badge: lmsOverview?.metrics.pending_daily_submissions,
        },
        {
          id: "project_reviews",
          label: "Project Reviews",
          icon: FolderKanban,
          badge: lmsOverview?.metrics.pending_project_reviews,
        },
        {
          id: "linkedin_reviews",
          label: "LinkedIn Reviews",
          icon: Share2,
          badge: lmsOverview?.metrics.pending_linkedin_reviews,
        },
        { id: "reports", label: "Performance & Reports", icon: BarChart3 },
        {
          id: "legacy_tasks",
          label: "Step Proofs & Leaderboard",
          icon: Shield,
          badge: overview?.metrics.pending_step_submissions,
        },
      ],
    },
  ];

  const m = lmsOverview?.metrics;

  return (
    <div className={sidePreviewOpen ? "max-w-[1680px] w-full mx-auto px-4 sm:px-6 py-5" : "max-w-7xl w-full mx-auto px-4 sm:px-6 py-7"}>
      <div className={sidePreviewOpen ? "grid grid-cols-1 xl:grid-cols-12 gap-5 items-start" : ""}>
        <div className={sidePreviewOpen ? "xl:col-span-7 space-y-5 min-w-0" : "space-y-6"}>
          {/* Header Banner */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                <Shield className="w-4 h-4" />
                <span>CodeXPETRA Internship Administration</span>
              </div>
              <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Learning, Project & Performance Control Center
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                Manage technology stacks, learning library, reusable project bank, daily coding problems, individual schedules, and reviews.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSidePreviewOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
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
                      <span>Intern View (Side Panel)</span>
                    </>
                  )}
                </button>
              </div>
            </div>

        {loadingOverview ? (
          <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
        ) : m ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0 text-xs">
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500">Interns</div>
              <div className="text-base font-bold text-slate-900">
                {m.active_interns}/{m.total_interns}
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200">
              <div className="text-[11px] font-semibold text-amber-700">Pending Reviews</div>
              <div className="text-base font-bold text-amber-900">
                {m.pending_daily_submissions + m.pending_project_reviews + m.pending_linkedin_reviews}
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-violet-50 border border-violet-200">
              <div className="text-[11px] font-semibold text-[#6D28D9]">Stacks / Modules</div>
              <div className="text-base font-bold text-slate-900">
                {m.total_stacks} / {m.total_learning_modules}
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-[11px] font-semibold text-emerald-700">Completion</div>
              <div className="text-base font-bold text-emerald-900">{m.completion_rate}%</div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Main Enterprise Sidebar + Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Sidebar */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-3 space-y-4">
          {navGroups.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {grp.group}
              </div>
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#6D28D9] text-white shadow-xs"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          active ? "bg-white/20 text-white" : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </aside>

        {/* Main Workspace Body */}
        <div className="lg:col-span-9 space-y-5">
          {activeSection === "dashboard" && (
            <div className="space-y-5">
              {/* Filter Bar */}
              {lmsOverview && (
                <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-2.5">
                  <select
                    value={filterStackId}
                    onChange={(e) => setFilterStackId(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="">All Tech Stacks</option>
                    {lmsOverview.filters.stacks.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filterStudentId}
                    onChange={(e) => setFilterStudentId(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="">All Students</option>
                    {lmsOverview.filters.students.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.full_name} (@{st.username})
                      </option>
                    ))}
                  </select>
                  <select
                    value={filterBatch}
                    onChange={(e) => setFilterBatch(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="">All Batches</option>
                    {lmsOverview.filters.batches.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    placeholder="Day #"
                    value={filterDay}
                    onChange={(e) => setFilterDay(e.target.value)}
                    className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending_review">Pending Review</option>
                    <option value="approved">Approved</option>
                    <option value="resubmission_required">Resubmission Required</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              )}

              {/* Full Overview KPI Grid */}
              {m && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {[
                    { label: "Total Registered Interns", val: m.total_interns, action: () => setActiveSection("students") },
                    { label: "Active Interns", val: m.active_interns, action: () => setActiveSection("students") },
                    { label: "Technology Stacks", val: m.total_stacks, action: () => setActiveSection("stacks") },
                    { label: "Learning Modules", val: m.total_learning_modules, action: () => setActiveSection("learning") },
                    { label: "Project Templates", val: m.total_projects, action: () => setActiveSection("projects") },
                    { label: "Assigned Projects", val: m.total_assigned_projects, action: () => setActiveSection("projects") },
                    { label: "Coding Problems", val: m.total_coding_problems, action: () => setActiveSection("problems") },
                    { label: "Today's Scheduled Plans", val: m.todays_assigned_tasks, action: () => setActiveSection("planner") },
                    { label: "Pending Daily Screenshots", val: m.pending_daily_submissions, action: () => setActiveSection("daily_submissions") },
                    { label: "Pending Project Reviews", val: m.pending_project_reviews, action: () => setActiveSection("project_reviews") },
                    { label: "Pending LinkedIn Reviews", val: m.pending_linkedin_reviews, action: () => setActiveSection("linkedin_reviews") },
                    { label: "Overall Approval Rate", val: `${m.completion_rate}%`, action: () => setActiveSection("reports") },
                  ].map((card) => (
                    <button
                      key={card.label}
                      type="button"
                      onClick={card.action}
                      className="bg-white rounded-2xl border border-slate-200 p-4 text-left hover:border-[#6D28D9] transition-colors cursor-pointer"
                    >
                      <div className="text-[11px] font-semibold text-slate-500">{card.label}</div>
                      <div className="text-2xl font-bold text-slate-900 mt-1">{card.val}</div>
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Review Panel */}
              <AdminDailyAndLinkedInReviewsTab mode="daily" onChanged={loadOverview} />
            </div>
          )}

          {activeSection === "students" && (
            <AdminStudentsTab
              onChanged={loadOverview}
              onOpenWorkspace={(sid) => openStudentWorkspace(sid, "student_workspace")}
              onPreviewIntern={(sid) => openSidePreviewFor(sid)}
            />
          )}

          {activeSection === "stacks" && (
            <AdminStacksAndLibraryTab initialSection="stacks" onChanged={loadOverview} />
          )}

          {activeSection === "learning" && (
            <AdminStacksAndLibraryTab initialSection="library" onChanged={loadOverview} />
          )}

          {activeSection === "projects" && (
            <AdminProjectsTab initialSubView="projects" onChanged={loadOverview} />
          )}

          {activeSection === "problems" && <AdminCodingProblemsTab onChanged={loadOverview} />}

          {activeSection === "student_workspace" && (
            <AdminStudentWorkspaceTab
              initialStudentId={workspaceStudentId}
              initialSubTab="setup"
              onChanged={loadOverview}
            />
          )}

          {activeSection === "planner" && (
            <AdminStudentWorkspaceTab
              initialStudentId={workspaceStudentId}
              initialSubTab="planner"
              onChanged={loadOverview}
            />
          )}

          {activeSection === "daily_submissions" && (
            <AdminDailyAndLinkedInReviewsTab mode="daily" onChanged={loadOverview} />
          )}

          {activeSection === "project_reviews" && (
            <AdminProjectsTab initialSubView="reviews" onChanged={loadOverview} />
          )}

          {activeSection === "linkedin_reviews" && (
            <AdminDailyAndLinkedInReviewsTab mode="linkedin" onChanged={loadOverview} />
          )}

          {activeSection === "reports" && (
            <AdminDailyAndLinkedInReviewsTab
              mode="reports"
              onOpenStudentWorkspace={(sid) => openStudentWorkspace(sid, "student_workspace")}
              onChanged={loadOverview}
            />
          )}

          {activeSection === "practice_modules" && (
            <AdminCurriculumTab onChanged={loadOverview} />
          )}

          {activeSection === "legacy_tasks" && (
            <div className="space-y-6">
              <AdminSubmissionsTab onChanged={loadOverview} />
              <AdminTasksAndPointsTab onChanged={loadOverview} />
            </div>
          )}
        </div>
      </div>
        </div>

        {/* Right Sticky Side-by-Side Live Intern Preview */}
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
