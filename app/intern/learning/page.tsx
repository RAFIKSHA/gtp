"use client";

import React, { Suspense } from "react";
import { InternShell } from "@/components/intern/InternShell";
import { SyllabusLearningWorkspace } from "@/components/intern/SyllabusLearningWorkspace";

export default function InternLearningPage() {
  return (
    <InternShell requiredRole="student" fullBleed>
      {(user) => (
        <Suspense fallback={<div className="p-8 text-sm text-zinc-600">Loading syllabus...</div>}>
          <SyllabusLearningWorkspace user={user} />
        </Suspense>
      )}
    </InternShell>
  );
}
