"use client";

import React from "react";
import { GATE_BRANCHES, useBranch } from "@/context/BranchContext";

export function BranchSwitcher({
  label = "Active GATE Paper:",
  compact = false,
}: {
  label?: string;
  compact?: boolean;
}) {
  const { branch, setBranch } = useBranch();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {label && <span className="text-xs font-semibold text-slate-500 mr-1">{label}</span>}
      {GATE_BRANCHES.map((item) => {
        const active = item.code === branch;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setBranch(item.code)}
            className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition-all border ${
              compact ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-xs sm:text-sm"
            } ${
              active
                ? "bg-[#2563EB] text-white border-[#2563EB] shadow-sm"
                : "bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:text-[#2563EB]"
            }`}
            title={item.name}
          >
            <span>{item.code}</span>
            {!compact && (
              <span className={`hidden md:inline font-normal ${active ? "text-blue-100" : "text-slate-400"}`}>
                • {item.shortName}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
