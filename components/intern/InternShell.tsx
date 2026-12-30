"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Code2,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  LogOut,
  Maximize2,
  Minimize2,
  Shield,
  Trophy,
} from "lucide-react";
import { useFullscreen } from "@/components/ui/FullscreenButton";
import {
  exitInternPreview,
  getInternSession,
  isSidePreviewWindow,
  logoutIntern,
} from "@/lib/intern/api";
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
  const [canReturnAdmin, setCanReturnAdmin] = useState(false);
  const [returningAdmin, setReturningAdmin] = useState(false);
  const [isSidePreview, setIsSidePreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  useEffect(() => {
    setIsSidePreview(isSidePreviewWindow());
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
        setCanReturnAdmin(Boolean(session.can_return_admin));
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) router.replace("/intern-login");
      });
    return () => {
      cancelled = true;
    };
  }, [requiredRole, router]);

  const handleReturnToAdmin = async () => {
    setReturningAdmin(true);
    try {
      const res = await exitInternPreview();
      router.replace(res.redirect_to || "/intern/admin/dashboard");
    } catch {
      setReturningAdmin(false);
    }
  };

  const handleLogout = async () => {
    await logoutIntern();
    router.replace("/intern-login");
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center p-6">
        <div className="flex items-center gap-2.5 text-sm font-medium text-zinc-600">
          <Loader2 className="w-5 h-5 animate-spin text-[#6D28D9]" />
          <span>Loading Internship Portal...</span>
        </div>
      </div>
    );
  }

  const studentLinks = [
    { label: "Dashboard", href: "/intern/dashboard", icon: LayoutDashboard },
    { label: "Daily Learning", href: "/intern/today", icon: CalendarDays },
    { label: "Learning", href: "/intern/learning", icon: BookOpen },
    { label: "Problems", href: "/intern/problems", icon: Code2 },
    { label: "Projects", href: "/intern/tasks", icon: FolderKanban },
    { label: "Leaderboard", href: "/intern/leaderboard", icon: Trophy },
  ];

  const adminLinks = [
    { label: "Admin Console", href: "/intern/admin/dashboard", icon: Shield },
  ];

  const navLinks = user.role === "admin" ? adminLinks : studentLinks;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9FC] text-slate-900">
      {/* Clean White CodexPetra Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
          {/* Left Brand */}
          <Link
            href={user.role === "admin" ? "/intern/admin/dashboard" : "/intern/dashboard"}
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-white border border-slate-200 flex items-center justify-center">
              <Image
                src="/images/codexpetra-logo.jpg"
                alt="CodexPetra"
                width={32}
                height={32}
                className="object-contain w-8 h-8"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900">
                CodexPetra
              </span>
              {user.role === "admin" && (
                <span className="px-2 py-0.5 rounded-md bg-violet-50 text-[#6D28D9] border border-violet-200 text-[10px] font-bold uppercase tracking-wider">
                  Admin
                </span>
              )}
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1 overflow-x-auto">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`) ||
                (item.href === "/intern/learning" && pathname.startsWith("/intern/practice")) ||
                (item.href === "/intern/today" &&
                  (pathname.startsWith("/intern/upcoming") || pathname.startsWith("/intern/submissions")));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? "bg-violet-50 text-[#6D28D9] border border-violet-200"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Utility Pill Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {headerRightExtra}

            {canReturnAdmin && !isSidePreview && (
              <button
                type="button"
                onClick={handleReturnToAdmin}
                disabled={returningAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{returningAdmin ? "Returning..." : "Back to Admin"}</span>
              </button>
            )}

            {user.role === "student" && (
              <div
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold"
                title={`${user.full_name} (@${user.username})`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>{user.total_points} points</span>
              </div>
            )}

            {!isSidePreview && (
              <>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit Full Screen" : "Full screen"}
                  title={isFullscreen ? "Exit Full Screen (Esc)" : "Enter Full Screen"}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    isFullscreen
                      ? "bg-[#6D28D9] border-[#6D28D9] text-white"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {isFullscreen ? "Exit" : "Full screen"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Compact Nav Strip (< xl) */}
        {user.role === "student" && (
          <div className="xl:hidden border-t border-slate-200 px-3 py-1.5 flex items-center gap-1 overflow-x-auto bg-white">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    active ? "bg-violet-50 text-[#6D28D9] border border-violet-200" : "text-slate-600"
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

      <div
        className={
          fullBleed
            ? "flex-1 flex flex-col min-h-0"
            : "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7"
        }
      >
        {children(user)}
      </div>
    </div>
  );
}
