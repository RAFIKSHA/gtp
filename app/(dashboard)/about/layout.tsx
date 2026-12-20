import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About CodexPetra GATE",
  description:
    "Learn about the open-access CodexPetra GATE Preparation Portal supporting CS, DA, EC, EE, ME, and CE aspirants.",
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
