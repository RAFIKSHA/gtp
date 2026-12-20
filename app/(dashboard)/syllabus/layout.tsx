import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Official GATE Syllabus",
  description:
    "Browse branch-wise official GATE syllabus units, topics, completion tracking, notes, and practice sets.",
};

export default function SyllabusLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
