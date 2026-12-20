"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type GatePaperCode = "CS" | "DA" | "EC" | "EE" | "ME" | "CE";

export interface GateBranchMeta {
  code: GatePaperCode;
  backendBranchCode: string;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
}

export const GATE_BRANCHES: GateBranchMeta[] = [
  {
    code: "CS",
    backendBranchCode: "CSE",
    name: "Computer Science & Information Technology",
    shortName: "CS & IT",
    tagline: "Algorithms, OS, DBMS, COA, CN, Theory of Computation & Compiler Design",
    accentHex: "#2563EB",
  },
  {
    code: "DA",
    backendBranchCode: "DA",
    name: "Data Science & Artificial Intelligence",
    shortName: "Data Science & AI",
    tagline: "Probability, Linear Algebra, ML, AI, Databases & Python Programming",
    accentHex: "#7C3AED",
  },
  {
    code: "EC",
    backendBranchCode: "ECE",
    name: "Electronics & Communication Engineering",
    shortName: "ECE",
    tagline: "Networks, Electronic Devices, Analog & Digital Circuits, Signals & EMFT",
    accentHex: "#2563EB",
  },
  {
    code: "EE",
    backendBranchCode: "EE",
    name: "Electrical Engineering",
    shortName: "Electrical",
    tagline: "Power Systems, Electrical Machines, Power Electronics, Control & Circuits",
    accentHex: "#2563EB",
  },
  {
    code: "ME",
    backendBranchCode: "ME",
    name: "Mechanical Engineering",
    shortName: "Mechanical",
    tagline: "Thermodynamics, Fluid Mechanics, SOM, Theory of Machines & Manufacturing",
    accentHex: "#7C3AED",
  },
  {
    code: "CE",
    backendBranchCode: "CE",
    name: "Civil Engineering",
    shortName: "Civil",
    tagline: "Structural, Geotechnical, Water Resources, Environmental & Transportation",
    accentHex: "#2563EB",
  },
];

const ALIAS_TO_PAPER: Record<string, GatePaperCode> = {
  CS: "CS",
  CSE: "CS",
  DA: "DA",
  DSAI: "DA",
  EC: "EC",
  ECE: "EC",
  EE: "EE",
  ME: "ME",
  CE: "CE",
};

export function normalizeBranchCode(raw?: string | null): GatePaperCode {
  if (!raw) return "CS";
  const upper = raw.trim().toUpperCase();
  return ALIAS_TO_PAPER[upper] || "CS";
}

export function getBranchMeta(code?: string | null): GateBranchMeta {
  const normalized = normalizeBranchCode(code);
  return GATE_BRANCHES.find((b) => b.code === normalized) || GATE_BRANCHES[0];
}

const STORAGE_KEY = "codexpetra-gate-branch";

interface BranchContextValue {
  branch: GatePaperCode;
  branchMeta: GateBranchMeta;
  setBranch: (nextBranch: string, options?: { syncUrl?: boolean }) => void;
  branchHref: (path: string, extraParams?: Record<string, string | number | undefined | null>) => string;
}

const BranchContext = createContext<BranchContextValue>({
  branch: "CS",
  branchMeta: GATE_BRANCHES[0],
  setBranch: () => {},
  branchHref: (path) => path,
});

function BranchUrlSynchronizer({
  onUrlBranch,
}: {
  onUrlBranch: (branchCode: GatePaperCode | null) => void;
}) {
  const searchParams = useSearchParams();
  const branchParam = searchParams.get("branch") || searchParams.get("paper");

  useEffect(() => {
    if (branchParam) {
      onUrlBranch(normalizeBranchCode(branchParam));
    } else {
      onUrlBranch(null);
    }
  }, [branchParam, onUrlBranch]);

  return null;
}

function BranchProviderInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [branch, setBranchState] = useState<GatePaperCode>("CS");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && ALIAS_TO_PAPER[saved.toUpperCase()]) {
        setBranchState(normalizeBranchCode(saved));
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleUrlBranch = useCallback((urlBranch: GatePaperCode | null) => {
    if (!urlBranch) return;
    setBranchState(urlBranch);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, urlBranch);
      } catch {
        // Ignore storage access errors
      }
    }
  }, []);

  const setBranch = useCallback(
    (nextBranch: string, options?: { syncUrl?: boolean }) => {
      const normalized = normalizeBranchCode(nextBranch);
      setBranchState(normalized);
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, normalized);
        } catch {
          // Ignore storage access errors
        }
      }

      const syncUrl = options?.syncUrl ?? true;
      if (syncUrl && typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        params.set("branch", normalized);
        params.delete("paper");
        // Drop stale subject/topic params if user explicitly changes branch from switcher
        params.delete("subject");
        params.delete("topic");
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
      }
    },
    [pathname, router]
  );

  const branchHref = useCallback(
    (path: string, extraParams?: Record<string, string | number | undefined | null>) => {
      const [basePath, existingQuery] = path.split("?");
      const params = new URLSearchParams(existingQuery || "");
      if (!params.has("branch")) {
        params.set("branch", branch);
      }
      if (extraParams) {
        Object.entries(extraParams).forEach(([k, v]) => {
          if (v !== undefined && v !== null && String(v).trim() !== "") {
            params.set(k, String(v));
          }
        });
      }
      const queryStr = params.toString();
      return queryStr ? `${basePath}?${queryStr}` : basePath;
    },
    [branch]
  );

  const branchMeta = useMemo(() => getBranchMeta(branch), [branch]);

  return (
    <BranchContext.Provider value={{ branch, branchMeta, setBranch, branchHref }}>
      <Suspense fallback={null}>
        <BranchUrlSynchronizer onUrlBranch={handleUrlBranch} />
      </Suspense>
      {children}
    </BranchContext.Provider>
  );
}

export function BranchProvider({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<>{children}</>}>
      <BranchProviderInner>{children}</BranchProviderInner>
    </Suspense>
  );
}

export function useBranch() {
  return useContext(BranchContext);
}
