import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Feedback",
  description:
    "Reach the CodexPetra GATE team to report question corrections, request subjects, or share feedback.",
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
