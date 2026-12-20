import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Previous Year Questions (PYQs)",
  description:
    "Solve verified GATE previous year questions filtered by branch, subject, topic, year, difficulty, and format.",
};

export default function PyqLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
