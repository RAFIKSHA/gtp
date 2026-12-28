import type { Metadata } from "next";
import React, { Suspense } from "react";
import { JetBrains_Mono, Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import { Loader2 } from "lucide-react";
import "./intern-theme.css";

const internSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-intern-serif",
});

const internSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-intern-sans",
});

const internMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-intern-mono",
});

export const metadata: Metadata = {
  title: {
    default: "CodexPetra Internship Portal",
    template: "%s | CodexPetra Internship",
  },
  description:
    "Enterprise engineering internship workspace, practical labs, daily tasks, and leaderboard.",
};

export default function InternRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${internSerif.variable} ${internSans.variable} ${internMono.variable} intern-theme-root min-h-screen`}
    >
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
          </div>
        }
      >
        {children}
      </Suspense>
    </div>
  );
}
