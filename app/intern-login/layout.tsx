import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Intern Login | CodexPetra Internship Portal",
  description: "Enterprise sign-in for CodexPetra Internship Portal students and administrators.",
};

export default function InternLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
