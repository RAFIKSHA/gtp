"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { InternShell } from "@/components/intern/InternShell";
import { ProjectDailyWorkspace } from "@/components/intern/ProjectDailyWorkspace";

export default function InternProjectWorkspacePage() {
  const params = useParams<{ assignmentId: string }>();
  const assignmentId = params?.assignmentId;

  return (
    <InternShell requiredRole="student" fullBleed>
      {() => (
        <div className="min-h-[calc(100vh-3.5rem)] bg-[#F4F7FB] py-6 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto space-y-4">
            <Link
              href="/intern/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E56E8] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </Link>

            {assignmentId ? (
              <ProjectDailyWorkspace assignmentId={assignmentId} />
            ) : null}
          </div>
        </div>
      )}
    </InternShell>
  );
}
