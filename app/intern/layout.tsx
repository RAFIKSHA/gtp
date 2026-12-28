import type { Metadata } from "next";
import React, { Suspense } from "react";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: {
    default: "CodexPetra Internship Portal",
    template: "%s | CodexPetra Internship",
  },
  description: "Enterprise engineering internship workspace, practical labs, daily tasks, and leaderboard.",
};

export default function InternRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-[#0F3D3E]" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
