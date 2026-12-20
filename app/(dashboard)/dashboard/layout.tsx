import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Branch Dashboard",
  description:
    "View branch-specific GATE subjects, syllabus mastery, PYQs, and quick preparation links.",
};

export default function DashboardPageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
