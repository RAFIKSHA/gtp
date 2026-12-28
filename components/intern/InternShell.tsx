"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckSquare,
  LayoutDashboard,
  Loader2,
  LogOut,
  Maximize2,
  Minimize2,
  Shield,
  Trophy,
} from "lucide-react";
import { useFullscreen } from "@/components/ui/FullscreenButton";
import { getInternSession, logoutIntern } from "@/lib/intern/api";
import type { InternRole, InternUser } from "@/types/internship";

interface InternShellProps {
  requiredRole: InternRole;
  fullBleed?: boolean;
  headerRightExtra?: React.ReactNode;
  children: (user: InternUser) => React.ReactNode;
}

export function InternShell({
  requiredRole,
  fullBleed = false,
  headerRightExtra,
  children,
}: InternShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<InternUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  useEffect(() => {
    let cancelled = false;
    getInternSession()
      .then((session) => {
        if (cancelled) return;
        if (!session.authenticated || !session.user) {
          router.replace("/intern-login");
          return;
        }
        if (session.user.role !== requiredRole) {
          router.replace(
            session.user.role === "admin"
              ? "/intern/admin/dashboard"
              : "/intern/dashboard"
          );
          return;
        }
        setUser(session.user);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) router.replace("/intern-login");
      });
    return () => {
      cancelled = true;
    };
  }, [requiredRole, router]);

  const handleLogout = async () => {
    await logoutIntern();
    router.replace("/intern-login");
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-6">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-[#0F3D3E]" />
          <span>Loading Internship Portal...</span>
        </div>
      </div>
    );
  }

  const studentLinks = [
    { label: "Dashboard", href: "/intern/dashboard", icon: LayoutDashboard },
    { label: "Practice Portal", href: "/intern/practice", icon: BookOpen },
    { label: "Daily Tasks", href: "/intern/tasks", icon: CheckSquare },
    { label: "Leaderboard", href: "/intern/leaderboard", icon: Trophy },
  ];

  const adminLinks = [
    { label: "Admin Console", href: "/intern/admin/dashboard", icon: Shield },
  ];

  const navLinks = user.role === "admin" ? adminLinks : studentLinks;

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F5F9] text-slate-900">
      {/* Enterprise Dark Teal Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#0F3D3E] text-white border-b border-[#0B2E2F] shadow-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href={user.role === "admin" ? "/intern/admin/dashboard" : "/intern/dashboard"}
              className="flex items-center gap-2.5 shrink-0"
            >
              <div className="w-8 h-8 rounded-md overflow-hidden bg-white border border-white/20 flex items-center justify-center">
                <Image
                  src="/images/codexpetra-logo.jpg"
                  alt="CodexPetra"
                  width={32}
                  height={32}
                  className="object-contain w-8 h-8"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-white">
                  CodexPetra
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-teal-900/80 text-teal-100 border border-teal-700/60">
                  {user.role === "admin" ? "Intern Admin" : "Intern Lab"}
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      active
                        ? "bg-white/15 text-white font-semibold"
                        : "text-teal-100/85 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {headerRightExtra}

            {user.role === "student" && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0B2E2F] border border-teal-700/60 text-xs font-semibold text-teal-100">
                <Award className="w-3.5 h-3.5 text-amber-300" />
                <span>{user.total_points} pts</span>
              </div>
            )}

            <div className="hidden sm:flex flex-col text-right leading-tight">
              <span className="text-xs font-semibold text-white">{user.full_name}</span>
              <span className="text-[10px] text-teal-200/80">@{user.username}</span>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit Full Screen" : "Enter Full Screen"}
              title={isFullscreen ? "Exit Full Screen (Esc)" : "Enter Full Screen"}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                isFullscreen
                  ? "bg-teal-600 text-white hover:bg-teal-500"
                  : "bg-white/10 hover:bg-white/20 text-white"
              }`}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
              <span className="hidden lg:inline">
                {isFullscreen ? "Exit Full Screen" : "Full Screen"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        {user.role === "student" && (
          <div className="md:hidden border-t border-teal-800/70 px-3 py-1.5 flex items-center gap-1 overflow-x-auto">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                    active ? "bg-white/15 text-white" : "text-teal-100/80"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </header>

      <div className={fullBleed ? "flex-1 flex flex-col min-h-0" : "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6"}>
        {children(user)}
      </div>
    </div>
  );
}
