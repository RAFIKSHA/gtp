import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import "../intern/intern-theme.css";

const internSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-intern-serif",
});

const internSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-intern-sans",
});

const internMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-intern-mono",
});

export const metadata: Metadata = {
  title: "Intern Login | CodexPetra Internship Portal",
  description:
    "Enterprise sign-in for CodexPetra Internship Portal students and administrators.",
};

export default function InternLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${internSerif.variable} ${internSans.variable} ${internMono.variable} intern-theme-root min-h-screen`}
    >
      {children}
    </div>
  );
}
