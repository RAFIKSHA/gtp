"use client";

import React, { useState, useEffect, Suspense } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Sidebar } from "@/components/navigation/Sidebar";
import { Topbar } from "@/components/navigation/Topbar";
import { MobileDrawer } from "@/components/navigation/MobileDrawer";
import { useAuth } from "@/context/AuthContext";

function DashboardLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const { user, loading, loginWithCodexPetra } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      loginWithCodexPetra(pathname || "/dashboard");
      return;
    }
    if (!user.is_onboarded) {
      router.replace("/checkin");
    }
  }, [user, loading, pathname, router, loginWithCodexPetra]);

  if (loading || !user || !user.is_onboarded) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#8B16F7]" />
        <p className="text-xs text-[var(--text-secondary)]">
          Verifying your CodexPetra session...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Persistent Sidebar */}
      <div className="hidden md:flex shrink-0">
        <Suspense fallback={<div className="w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]" />}>
          <Sidebar />
        </Suspense>
      </div>

      {/* Mobile Drawer */}
      <Suspense fallback={null}>
        <MobileDrawer
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />
      </Suspense>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <Suspense fallback={<div className="h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]" />}>
          <Topbar onMenuClick={() => setMobileMenuOpen(true)} />
        </Suspense>
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-200">
          <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-muted)]">Loading content...</div>}>
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)] gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#8B16F7]" />
          <p className="text-xs text-[var(--text-secondary)]">Loading...</p>
        </div>
      }
    >
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  );
}
