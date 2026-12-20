import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Study Resources & Revision Guides",
  description:
    "Access structured GATE concept notes, quick revision summaries, PYQ banks, and exam guides.",
};

export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
