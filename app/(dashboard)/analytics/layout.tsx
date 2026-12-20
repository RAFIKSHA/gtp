import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Performance Analytics",
  description:
    "Track branch-scoped GATE syllabus progress, accuracy percentages, weak areas, and mock test history.",
};

export default function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
