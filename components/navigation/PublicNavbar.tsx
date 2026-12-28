"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu, X, BookOpen, GraduationCap, Briefcase } from "lucide-react";
import { FullscreenButton } from "@/components/ui/FullscreenButton";
import { GATE_BRANCHES, useBranch, type GatePaperCode } from "@/context/BranchContext";

export function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { branch, branchMeta, setBranch, branchHref } = useBranch();
  const [papersOpen, setPapersOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPapersOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setPapersOpen(false);
  }, [pathname, branch]);

  const handleSelectBranch = (code: GatePaperCode) => {
    setBranch(code, { syncUrl: false });
    setPapersOpen(false);
    setMobileOpen(false);
    router.push(`/dashboard?branch=${code}`);
  };

  const navItems = [
    { label: "Home", href: "/", match: (p: string) => p === "/" },
    {
      label: "Syllabus",
      href: branchHref("/syllabus"),
      match: (p: string) =>
        p.startsWith("/syllabus") || p.startsWith("/subjects") || p.startsWith("/learning-path"),
    },
    {
      label: "Previous Year Questions",
      shortLabel: "PYQs",
      href: branchHref("/pyq"),
      match: (p: string) => p.startsWith("/pyq"),
    },
    {
      label: "Practice",
      href: branchHref("/practice"),
      match: (p: string) => p.startsWith("/practice"),
    },
    {
      label: "Mock Tests",
      href: branchHref("/mock-tests"),
      match: (p: string) => p.startsWith("/mock-tests"),
    },
    {
      label: "Study Resources",
      shortLabel: "Resources",
      href: branchHref("/resources"),
      match: (p: string) => p.startsWith("/resources"),
    },
  ];

  const isPapersActive = pathname.startsWith("/dashboard");

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <a
          href="https://codexpetra.com"
          target="_blank"
          rel="noopener noreferrer"
          title="Visit CodexPetra Main Platform (codexpetra.com)"
          className="flex items-center gap-2.5 shrink-0 group"
        >
          <div className="relative w-10 h-10 shrink-0 rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm transition-transform group-hover:scale-105">
            <Image
              src="/images/codexpetra-logo.jpg"
              alt="CodexPetra Logo"
              width={40}
              height={40}
              className="object-contain w-10 h-10"
              preload
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[15px] font-bold tracking-tight text-slate-900">
              CodexPetra <span className="text-[#7C3AED]">GATE</span>
            </span>
            <span className="text-[10px] font-medium text-slate-500 mt-0.5">
              Structured Exam Prep
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {/* Home */}
          <Link
            href="/"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname === "/"
                ? "text-[#2563EB] bg-blue-50 font-semibold"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            Home
          </Link>

          {/* GATE Papers Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setPapersOpen((prev) => !prev)}
              aria-expanded={papersOpen}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isPapersActive
                  ? "text-[#2563EB] bg-blue-50 font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <span>GATE Papers</span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-[#7C3AED]/10 text-[#7C3AED]">
                {branch}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${papersOpen ? "rotate-180" : ""}`}
              />
            </button>

            {papersOpen && (
              <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50">
                <div className="px-3 py-2 border-b border-slate-100 mb-1 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Select GATE Paper
                  </span>
                  <span className="text-[11px] font-medium text-[#7C3AED]">
                    Active: {branchMeta.code}
                  </span>
                </div>
                <div className="space-y-1">
                  {GATE_BRANCHES.map((item) => {
                    const active = item.code === branch;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => handleSelectBranch(item.code)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start gap-3 transition-colors ${
                          active
                            ? "bg-blue-50 text-[#2563EB]"
                            : "hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-8 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${
                            active
                              ? "bg-[#2563EB] text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {item.code}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{item.name}</div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">
                            {item.shortName} Dashboard & Syllabus
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Remaining Primary Links */}
          {navItems.slice(1).map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "text-[#2563EB] bg-blue-50 font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Context Pill + Fullscreen Toggle + Mobile Menu Button (No Login / Signup) */}
        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard?branch=${branch}`}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-blue-200 bg-blue-50/80 text-[#2563EB] hover:bg-blue-100 transition-colors"
            title={`Open ${branchMeta.name} Dashboard`}
          >
            <GraduationCap className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>GATE {branch} Hub</span>
          </Link>

          <Link
            href="/intern-login"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0F3D3E] text-white hover:bg-[#134E4A] transition-colors whitespace-nowrap shadow-sm"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Intern Login</span>
          </Link>

          <FullscreenButton />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-4 shadow-lg">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#7C3AED]" />
              Select GATE Paper
            </p>
            <div className="grid grid-cols-3 gap-2">
              {GATE_BRANCHES.map((item) => {
                const active = item.code === branch;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelectBranch(item.code)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? "bg-[#2563EB] text-white border-[#2563EB]"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    GATE {item.code}
                  </button>
                );
              })}
            </div>
          </div>

          <nav className="space-y-1 border-t border-slate-100 pt-3">
            {navItems.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                    active
                      ? "bg-blue-50 text-[#2563EB] font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={branchHref("/dashboard")}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2.5 rounded-xl text-sm font-medium ${
                isPapersActive
                  ? "bg-blue-50 text-[#2563EB] font-semibold"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              GATE {branch} Dashboard
            </Link>
            <Link
              href="/intern-login"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold bg-[#0F3D3E] text-white hover:bg-[#134E4A]"
            >
              <Briefcase className="w-4 h-4" />
              <span>Intern Login</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
