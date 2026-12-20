import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Guided Learning Path",
  description:
    "Follow the structured GATE topic sequence with detailed concept notes, diagrams, and quick revision summaries.",
};

export default function LearningPathLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
