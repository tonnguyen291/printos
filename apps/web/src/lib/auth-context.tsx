"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiFetch } from "./api";

export type AuthUser = { id: string; email: string; name: string | null };
export type AuthOrg = { id: string; name: string; slug: string };

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  organization: AuthOrg | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    email: string;
    password: string;
    name: string;
    organizationName: string;
    organizationSlug: string;
  }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

const STORAGE_KEY = "printos_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [organization, setOrganization] = useState<AuthOrg | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    setToken(stored);
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setOrganization(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch<{ user: AuthUser; memberships: { organization: AuthOrg }[] }>(
          "/auth/me",
          { token },
        );
        if (cancelled) return;
        setUser(res.user);
        setOrganization(res.memberships[0]?.organization ?? null);
      } catch {
        if (cancelled) return;
        setToken(null);
        window.localStorage.removeItem(STORAGE_KEY);
        setUser(null);
        setOrganization(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<{ accessToken: string; user: AuthUser; organization: AuthOrg }>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) },
    );
    window.localStorage.setItem(STORAGE_KEY, res.accessToken);
    setToken(res.accessToken);
    setUser(res.user);
    setOrganization(res.organization);
  }, []);

  const register = useCallback(
    async (payload: {
      email: string;
      password: string;
      name: string;
      organizationName: string;
      organizationSlug: string;
    }) => {
      const res = await apiFetch<{ accessToken: string; user: AuthUser; organization: AuthOrg }>(
        "/auth/register",
        { method: "POST", body: JSON.stringify(payload) },
      );
      window.localStorage.setItem(STORAGE_KEY, res.accessToken);
      setToken(res.accessToken);
      setUser(res.user);
      setOrganization(res.organization);
    },
    [],
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
    setOrganization(null);
  }, []);

  const value = useMemo(
    () => ({ token, user, organization, loading, login, register, logout }),
    [token, user, organization, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
