"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react";
import { getInternSession, loginIntern } from "@/lib/intern/api";

export default function InternLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getInternSession()
      .then((session) => {
        if (cancelled) return;
        if (session.authenticated && session.user) {
          router.replace(
            session.user.role === "admin"
              ? "/intern/admin/dashboard"
              : "/intern/dashboard"
          );
          return;
        }
        setCheckingSession(false);
      })
      .catch(() => {
        if (!cancelled) setCheckingSession(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim() || !password) {
      setError("Please enter your username or email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginIntern(identifier.trim(), password);
      router.replace(
        result.redirect_to ||
          (result.user.role === "admin"
            ? "/intern/admin/dashboard"
            : "/intern/dashboard")
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
      setSubmitting(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex items-center justify-center p-6">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-[#0F3D3E]" />
          <span>Verifying internship session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 flex flex-col">
      {/* Dark Teal Enterprise Header */}
      <header className="bg-[#0F3D3E] text-white border-b border-[#0B2E2F]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg overflow-hidden bg-white border border-white/20 flex items-center justify-center shrink-0">
              <Image
                src="/images/codexpetra-logo.jpg"
                alt="CodexPetra Logo"
                width={36}
                height={36}
                className="object-contain w-9 h-9"
              />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white">
                CodexPetra Internship Portal
              </span>
              <p className="text-[11px] text-teal-100/80">
                Engineering Workspace & Evaluation Console
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to GATE Portal</span>
          </Link>
        </div>
      </header>

      {/* Main Centered Login Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/70">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F3D3E]">
              <ShieldCheck className="w-4 h-4" />
              <span>Authorized Access Only</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-1">
              Intern Portal Sign In
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Sign in with the credentials issued by your CodexPetra program administrator.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="intern-identifier"
                className="block text-xs font-semibold text-slate-700"
              >
                Username or Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="intern-identifier"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter username or email"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F3D3E]/25 focus:border-[#0F3D3E]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="intern-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="intern-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-10 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F3D3E]/25 focus:border-[#0F3D3E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 rounded"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#0F3D3E] hover:bg-[#134E4A] disabled:opacity-60 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Login</span>
              )}
            </button>

            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
              Public registration is disabled. Intern accounts are provisioned and managed exclusively by your program administrator.
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
