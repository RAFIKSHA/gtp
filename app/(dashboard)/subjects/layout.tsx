import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GATE Subjects Explorer",
  description:
    "Explore branch-isolated GATE engineering subjects, topic breakdowns, PYQs, and revision guides.",
};

export default function SubjectsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
