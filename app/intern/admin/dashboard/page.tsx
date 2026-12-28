"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  CheckSquare,
  ClipboardCheck,
  FolderKanban,
  Loader2,
  Shield,
  Users,
} from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { AdminCurriculumTab } from "@/components/intern/admin/AdminCurriculumTab";
import { AdminProjectsTab } from "@/components/intern/admin/AdminProjectsTab";
import { AdminStudentsTab } from "@/components/intern/admin/AdminStudentsTab";
import { AdminSubmissionsTab } from "@/components/intern/admin/AdminSubmissionsTab";
import { AdminTasksAndPointsTab } from "@/components/intern/admin/AdminTasksAndPointsTab";
import { internApiFetch } from "@/lib/intern/api";

type AdminTab = "submissions" | "projects" | "students" | "curriculum" | "tasks_points";

interface AdminOverviewResponse {
  metrics: {
    total_students: number;
    active_students: number;
    total_modules: number;
    total_steps: number;
    total_tasks: number;
    pending_step_submissions: number;
    pending_task_submissions: number;
    total_pending_reviews: number;
  };
}

function AdminConsoleContent() {
  const [activeTab, setActiveTab] = useState<AdminTab>("submissions");
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(true);

  const loadOverview = useCallback(async () => {
    try {
      const res = await internApiFetch<AdminOverviewResponse>("/admin/overview");
      setOverview(res);
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "submissions", label: "Review Submissions", icon: ClipboardCheck },
    { id: "projects", label: "Projects & Tasks", icon: FolderKanban },
    { id: "students", label: "Students & Credentials", icon: Users },
    { id: "curriculum", label: "Modules & Steps", icon: BookOpen },
    { id: "tasks_points", label: "Daily Tasks & Leaderboard", icon: CheckSquare },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
            <Shield className="w-4 h-4" />
            <span>Internship Administration Console</span>
          </div>
          <h1 className="font-intern-serif text-2xl sm:text-3xl font-bold text-zinc-900 mt-1">
            Program Control Center
          </h1>
          <p className="text-xs text-zinc-600 mt-1">
            Manage intern credentials, curriculum modules & steps, daily tasks, screenshot reviews, and leaderboard points.
          </p>
        </div>

        {loadingOverview ? (
          <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
        ) : overview ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500">Interns</div>
              <div className="text-lg font-bold text-slate-900">
                {overview.metrics.active_students}/{overview.metrics.total_students}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-200">
              <div className="text-[11px] font-semibold text-amber-700">Pending Reviews</div>
              <div className="text-lg font-bold text-amber-800">
                {overview.metrics.total_pending_reviews}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500">Modules / Steps</div>
              <div className="text-lg font-bold text-slate-900">
                {overview.metrics.total_modules} / {overview.metrics.total_steps}
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500">Daily Tasks</div>
              <div className="text-lg font-bold text-slate-900">
                {overview.metrics.total_tasks}
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Enterprise Tab Switcher */}
      <div className="bg-white rounded-2xl border border-stone-200 p-1.5 flex flex-wrap gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-[#6D28D9] text-white shadow-sm"
                  : "text-zinc-600 hover:bg-stone-100 hover:text-zinc-900"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.id === "submissions" &&
                overview &&
                overview.metrics.total_pending_reviews > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {overview.metrics.total_pending_reviews}
                  </span>
                )}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      {activeTab === "submissions" && (
        <AdminSubmissionsTab onChanged={loadOverview} />
      )}
      {activeTab === "projects" && (
        <AdminProjectsTab onChanged={loadOverview} />
      )}
      {activeTab === "students" && <AdminStudentsTab onChanged={loadOverview} />}
      {activeTab === "curriculum" && (
        <AdminCurriculumTab onChanged={loadOverview} />
      )}
      {activeTab === "tasks_points" && (
        <AdminTasksAndPointsTab onChanged={loadOverview} />
      )}
    </div>
  );
}

export default function InternAdminDashboardPage() {
  return (
    <InternShell requiredRole="admin">
      {() => <AdminConsoleContent />}
    </InternShell>
  );
}
