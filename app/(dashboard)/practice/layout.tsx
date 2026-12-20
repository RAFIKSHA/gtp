import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Practice Arena",
  description:
    "Practice GATE MCQ, MSQ, and NAT questions with official marking and step-by-step explanations.",
};

export default function PracticeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
