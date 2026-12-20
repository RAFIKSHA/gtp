"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  className = "",
}: {
  items: BreadcrumbItem[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500 mb-4 ${className}`}
    >
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-slate-500 hover:text-[#2563EB] transition-colors"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Home</span>
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="text-slate-500 hover:text-[#2563EB] transition-colors truncate max-w-[200px] sm:max-w-xs"
              >
                {item.label}
              </Link>
            ) : (
              <span className="font-medium text-slate-900 truncate max-w-[220px] sm:max-w-sm">
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
