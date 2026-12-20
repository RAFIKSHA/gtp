"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";

interface ChallengeInfo {
  challenge_id: string;
  target_email: string;
  target_name: string;
  otp_sent: boolean;
  progress: {
    attempts_count: number;
    bookmarks_count: number;
    mock_tests_count: number;
    topics_completed_count: number;
  };
}

function LinkAccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useAuth();

  const challengeId = searchParams.get("challenge") || "";
  const errorParam = searchParams.get("error") || "";

  const [challenge, setChallenge] = useState<ChallengeInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(challengeId));
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [otp, setOtp] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!challengeId) {
      setLoading(false);
      return;
    }

    fetch(`/api/proxy/v1/auth/link/${encodeURIComponent(challengeId)}/`, {
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Link challenge expired or not found.");
        return res.json();
      })
      .then((data: ChallengeInfo) => {
        setChallenge(data);
        setOtpSent(data.otp_sent);
      })
      .catch((err) => {
        setErrorMessage(err instanceof Error ? err.message : "Failed to load linking details.");
      })
      .finally(() => setLoading(false));
  }, [challengeId]);

  const handleSendOtp = async () => {
    if (!challengeId) return;
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/auth/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send-otp", challenge_id: challengeId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send verification code.");
      setOtpSent(true);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error sending verification code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeId || otp.trim().length !== 6) {
      setErrorMessage("Please enter the 6-digit verification code.");
      return;
    }
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/auth/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "confirm",
          challenge_id: challengeId,
          otp: otp.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed.");
      await refreshSession();
      router.replace(data.next_step === "checkin" ? "/checkin" : "/dashboard");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Error verifying account ownership.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col justify-between p-6 md:p-10">
      <div className="max-w-xl w-full mx-auto flex items-center justify-between pb-6 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-[var(--border-subtle)]">
            <Image
              src="/images/codexpetra-logo.jpg"
              alt="CodexPetra Logo"
              width={40}
              height={40}
              className="object-contain w-10 h-10"
            />
          </div>
          <div>
            <span className="font-extrabold text-base">
              CodexPetra <span className="text-[#8B16F7]">GATE</span>
            </span>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Safe Account Linking & Progress Recovery
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-xl w-full mx-auto my-10">
        {errorParam === "unverified_email" && !challengeId ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-500">
                <AlertCircle className="w-5 h-5" />
                Email Verification Required Before Linking
              </CardTitle>
              <CardDescription>
                An existing GATE profile matches your email address, but your CodexPetra email is not yet verified.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-[var(--text-secondary)] leading-relaxed">
              <p>
                To protect your existing GATE attempts, mock test history, and bookmarks, we never merge accounts based on an unverified email address.
              </p>
              <p>
                Please verify your email on CodexPetra first, then return to GATE and sign in again.
              </p>
              <div className="flex gap-3 pt-2">
                <Link href="/api/auth/login">
                  <Button variant="gradient">Retry Sign In</Button>
                </Link>
                <Link href="/">
                  <Button variant="secondary">Back to Home</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#8B16F7]" />
            <p className="text-xs text-[var(--text-secondary)]">Inspecting existing GATE profile...</p>
          </div>
        ) : challenge ? (
          <Card>
            <CardHeader>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#8B16F7]/15 text-[#C42BEE] w-fit mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Ownership Verification Required
              </div>
              <CardTitle>Link Your Existing GATE Profile</CardTitle>
              <CardDescription>
                We found an existing GATE preparation profile for{" "}
                <strong className="text-[var(--text-primary)]">{challenge.target_email}</strong>.
                Verify ownership to connect it to your CodexPetra account without losing any progress.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-center">
                <div>
                  <p className="text-lg font-extrabold text-[var(--text-primary)]">
                    {challenge.progress.attempts_count}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">Attempts</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-[var(--text-primary)]">
                    {challenge.progress.mock_tests_count}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">Mock Tests</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-[var(--text-primary)]">
                    {challenge.progress.bookmarks_count}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">Bookmarks</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-[var(--text-primary)]">
                    {challenge.progress.topics_completed_count}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">Topics Done</p>
                </div>
              </div>

              {!otpSent ? (
                <Button
                  type="button"
                  variant="gradient"
                  isLoading={submitting}
                  onClick={handleSendOtp}
                  leftIcon={<Mail className="w-4 h-4" />}
                  className="w-full"
                >
                  Send 6-Digit Verification Code to {challenge.target_email}
                </Button>
              ) : (
                <form onSubmit={handleConfirm} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                      Enter 6-Digit Verification Code sent to {challenge.target_email}
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                      placeholder="123456"
                      className="w-full px-4 py-3 rounded-xl text-center font-mono text-lg tracking-widest bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#8B16F7]"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      type="submit"
                      variant="gradient"
                      isLoading={submitting}
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                      className="flex-1"
                    >
                      Verify & Link Existing Progress
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={submitting}
                      onClick={handleSendOtp}
                    >
                      Resend Code
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>No Pending Link Challenge</CardTitle>
              <CardDescription>
                {errorMessage || "Start by signing in with your CodexPetra account."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/api/auth/login">
                <Button variant="gradient" leftIcon={<Sparkles className="w-4 h-4" />}>
                  Sign In with CodexPetra
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </main>

      <footer className="max-w-xl w-full mx-auto pt-6 border-t border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)]">
        © 2026 CodexPetra GATE Preparation Portal • Verified Account Linking
      </footer>
    </div>
  );
}

export default function LinkAccountPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#8B16F7]" />
        </div>
      }
    >
      <LinkAccountContent />
    </Suspense>
  );
}
