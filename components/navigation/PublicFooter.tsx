"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { GATE_BRANCHES, useBranch } from "@/context/BranchContext";

export function PublicFooter() {
  const { branchHref } = useBranch();
  const [year, setYear] = useState<number>(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="bg-slate-50 border-t border-slate-200 text-slate-600 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand & About */}
          <div className="space-y-3">
            <a
              href="https://codexpetra.com"
              target="_blank"
              rel="noopener noreferrer"
              title="Visit CodexPetra Main Platform (codexpetra.com)"
              className="inline-flex items-center gap-2.5 group"
            >
              <div className="relative w-9 h-9 shrink-0 rounded-lg overflow-hidden border border-slate-200 bg-white shadow-sm transition-transform group-hover:scale-105">
                <Image
                  src="/images/codexpetra-logo.jpg"
                  alt="CodexPetra Logo"
                  width={36}
                  height={36}
                  className="object-contain w-9 h-9"
                />
              </div>
              <span className="text-base font-bold text-slate-900">
                CodexPetra <span className="text-[#7C3AED]">GATE</span>
              </span>
            </a>
            <p className="text-sm text-slate-600 leading-relaxed">
              Structured, branch-focused GATE preparation platform featuring official syllabi,
              topic-wise PYQs, practice sets, study notes, and realistic mock examinations.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium">
              <Link href="/about" className="text-[#2563EB] hover:underline">
                About CodexPetra GATE
              </Link>
              <span className="text-slate-300">•</span>
              <Link href="/contact" className="text-[#2563EB] hover:underline">
                Contact & Support
              </Link>
            </div>
          </div>

          {/* GATE Branches */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              GATE Papers
            </h3>
            <ul className="space-y-2 text-sm">
              {GATE_BRANCHES.map((b) => (
                <li key={b.code}>
                  <Link
                    href={`/dashboard?branch=${b.code}`}
                    className="hover:text-[#2563EB] transition-colors flex items-center justify-between gap-2"
                  >
                    <span className="truncate">{b.name}</span>
                    <span className="text-xs font-semibold text-slate-400 shrink-0">
                      {b.code}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Preparation Modules */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Preparation Hub
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={branchHref("/syllabus")} className="hover:text-[#2563EB] transition-colors">
                  Official Syllabus
                </Link>
              </li>
              <li>
                <Link href={branchHref("/subjects")} className="hover:text-[#2563EB] transition-colors">
                  Subject Explorer
                </Link>
              </li>
              <li>
                <Link href={branchHref("/pyq")} className="hover:text-[#2563EB] transition-colors">
                  Previous Year Questions
                </Link>
              </li>
              <li>
                <Link href={branchHref("/practice")} className="hover:text-[#2563EB] transition-colors">
                  Practice Arena
                </Link>
              </li>
              <li>
                <Link href={branchHref("/mock-tests")} className="hover:text-[#2563EB] transition-colors">
                  Mock Test Series
                </Link>
              </li>
              <li>
                <Link href={branchHref("/resources")} className="hover:text-[#2563EB] transition-colors">
                  Study Resources
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Tools & Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Important Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href={branchHref("/analytics")} className="hover:text-[#2563EB] transition-colors">
                  Performance Analytics
                </Link>
              </li>
              <li>
                <Link href={branchHref("/bookmarks")} className="hover:text-[#2563EB] transition-colors">
                  Bookmarked Questions
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#2563EB] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#2563EB] transition-colors">
                  Contact & Feedback
                </Link>
              </li>
              <li>
                <a
                  href="https://codexpetra.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#7C3AED] transition-colors"
                >
                  CodexPetra Main Platform ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {year} CodexPetra GATE Portal. Open learning for engineering aspirants.</p>
          <p>CS • DA • EC • EE • ME • CE — Free public access with zero login barriers.</p>
        </div>
      </div>
    </footer>
  );
}
