"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { StudentProfile } from "@/types/student";

interface AuthContextType {
  user: StudentProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  refreshSession: () => Promise<StudentProfile | null>;
  loginWithCodexPetra: (nextPath?: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshSession = useCallback(async (): Promise<StudentProfile | null> => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = await res.json();
      if (data.authenticated && data.user) {
        setUser(data.user as StudentProfile);
        return data.user as StudentProfile;
      }
      setUser(null);
      return null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const loginWithCodexPetra = useCallback((nextPath?: string) => {
    const target = nextPath || (typeof window !== "undefined" ? window.location.pathname : "/dashboard");
    window.location.href = `/api/auth/login?next=${encodeURIComponent(target)}`;
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      window.location.href = data.logout_url || "/";
    } catch {
      window.location.href = "/";
    }
  }, []);

  const isAuthenticated = Boolean(user);
  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        refreshSession,
        loginWithCodexPetra,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
