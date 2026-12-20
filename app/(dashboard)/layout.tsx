"use client";

import React, { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { PublicNavbar } from "@/components/navigation/PublicNavbar";
import { PublicFooter } from "@/components/navigation/PublicFooter";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Suspense fallback={<div className="h-16 border-b border-slate-200 bg-white" />}>
        <PublicNavbar />
      </Suspense>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Suspense
          fallback={
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-7 h-7 animate-spin text-[#2563EB]" />
              <p className="text-xs font-medium">Loading GATE module...</p>
            </div>
          }
        >
          {children}
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <PublicFooter />
      </Suspense>
    </div>
  );
}
