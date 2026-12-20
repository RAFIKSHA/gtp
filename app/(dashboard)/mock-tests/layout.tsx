import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mock Test Series",
  description:
    "Take timed full-length, sectional, subject, and topic GATE mock tests with realistic exam palette and analysis.",
};

export default function MockTestsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
