import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { AuthProvider } from "@/context/AuthContext";
import { BranchProvider } from "@/context/BranchContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "CodexPetra GATE Portal | Syllabus, PYQs, Practice & Mock Tests",
    template: "%s | CodexPetra GATE",
  },
  description:
    "Free structured GATE preparation portal for CS, DA, EC, EE, ME, and CE: official syllabi, topic-wise learning paths, MCQ/MSQ/NAT practice, verified PYQs, and timed mock tests.",
  icons: {
    icon: "/images/codexpetra-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="crisp"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <ThemeProvider>
          <AuthProvider>
            <BranchProvider>{children}</BranchProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
