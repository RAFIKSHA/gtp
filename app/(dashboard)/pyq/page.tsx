"use client";

import React, { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { QuestionArena } from "@/components/questions/QuestionArena";

export default function PyqPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#2563EB]" />
          <p className="text-xs text-slate-500">Loading PYQ archive...</p>
        </div>
      }
    >
      <QuestionArena mode="pyq" />
    </Suspense>
  );
}
