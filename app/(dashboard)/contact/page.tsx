"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, MessageSquare, CheckCircle2, ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { useBranch } from "@/context/BranchContext";

export default function ContactPage() {
  const { branchHref } = useBranch();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <Breadcrumbs items={[{ label: "Contact & Support" }]} />

      <div className="space-y-2 pb-4 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Contact CodexPetra GATE
        </h1>
        <p className="text-sm text-slate-600">
          Report question typos, request new branch topics or PYQs, or reach out to the team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-1.5">
          <Mail className="w-5 h-5 text-[#2563EB]" />
          <h2 className="text-sm font-bold text-slate-900">Support Email</h2>
          <p className="text-xs text-slate-600">support@codexpetra.com</p>
        </div>
        <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-1.5">
          <MessageSquare className="w-5 h-5 text-[#7C3AED]" />
          <h2 className="text-sm font-bold text-slate-900">Main CodexPetra Platform</h2>
          <a
            href="https://codexpetra.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
          >
            Visit codexpetra.com <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </div>

      {submitted ? (
        <div className="p-8 rounded-2xl border border-emerald-200 bg-emerald-50 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900">Feedback Noted</h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Thank you for helping improve CodexPetra GATE Portal. For urgent academic corrections,
            you can also email support@codexpetra.com.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => setSubmitted(false)}>
              Send Another Message
            </Button>
            <Link href={branchHref("/dashboard")}>
              <Button variant="primary" size="sm">
                Return to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="p-6 md:p-8 rounded-3xl border border-slate-200 bg-white space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-slate-900">Send Feedback or Question Correction</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aspirant name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share question ID, branch, or feedback details..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <Button type="submit" variant="primary" size="md">
            Submit Feedback
          </Button>
        </form>
      )}
    </div>
  );
}
