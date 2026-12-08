"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getDefaultProgress, loadProgress, saveProgress } from "@/lib/storage";
import type { UserProgress } from "@/types/jlpt";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
const AUTH_STORAGE_KEY = "nihongomaster_auth_v1";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: string;
  streak_days: number;
  xp: number;
  target_level: string;
}

type SyncStatus = "idle" | "syncing" | "synced" | "offline";

interface AppContextValue {
  showRomaji: boolean;
  setShowRomaji: (v: boolean) => void;
  showFurigana: boolean;
  setShowFurigana: (v: boolean) => void;
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
  progress: UserProgress;
  updateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  toggleMastered: (id: string) => void;
  user: AuthUser | null;
  token: string | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    target_level: string;
    role: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  syncNow: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 1000 * 60 * 5, retry: 0 } },
      })
  );

  const [showRomaji, setShowRomaji] = useState(true);
  const [showFurigana, setShowFurigana] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(getDefaultProgress);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
    const savedTheme = window.localStorage.getItem("nihongomaster_theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
    if ("serviceWorker" in navigator && window.location.protocol === "https:") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    try {
      const rawAuth = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (rawAuth) {
        const parsed = JSON.parse(rawAuth) as { user: AuthUser; token: string };
        setUser(parsed.user);
        setToken(parsed.token);
      }
    } catch {
      // ignore corrupted auth storage
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    window.localStorage.setItem("nihongomaster_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const pushProgressToCloud = useCallback(
    async (nextProgress: UserProgress, activeToken: string | null) => {
      if (!activeToken) return;
      setSyncStatus("syncing");
      try {
        const res = await fetch(`${API_BASE}/progress/sync`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${activeToken}`,
          },
          credentials: "include",
          body: JSON.stringify(nextProgress),
        });
        if (!res.ok) throw new Error("Sync failed");
        const data = await res.json();
        setSyncStatus("synced");
        setLastSyncedAt(data.updated_at || new Date().toISOString());
      } catch {
        setSyncStatus("offline");
      }
    },
    []
  );

  const pullProgressFromCloud = useCallback(async (activeToken: string) => {
    setSyncStatus("syncing");
    try {
      const res = await fetch(`${API_BASE}/progress/sync`, {
        headers: { Authorization: `Bearer ${activeToken}` },
        credentials: "include",
      });
      if (!res.ok) throw new Error("Pull failed");
      const data = await res.json();
      if (data.progress) {
        setProgress((localPrev) => {
          const merged: UserProgress = {
            ...localPrev,
            ...data.progress,
            masteredIds: Array.from(
              new Set([...localPrev.masteredIds, ...(data.progress.masteredIds || [])])
            ),
            xp: Math.max(localPrev.xp, data.progress.xp || 0),
            streakDays: Math.max(localPrev.streakDays, data.progress.streakDays || 1),
            srsCards: { ...localPrev.srsCards, ...(data.progress.srsCards || {}) },
          };
          saveProgress(merged);
          return merged;
        });
      }
      setSyncStatus("synced");
      setLastSyncedAt(data.updated_at || new Date().toISOString());
    } catch {
      setSyncStatus("offline");
    }
  }, []);

  const updateProgress = (updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      if (token) {
        void pushProgressToCloud(next, token);
      }
      return next;
    });
  };

  const toggleMastered = (id: string) => {
    updateProgress((prev) => {
      const exists = prev.masteredIds.includes(id);
      const masteredIds = exists
        ? prev.masteredIds.filter((x) => x !== id)
        : [...prev.masteredIds, id];
      return {
        ...prev,
        masteredIds,
        xp: exists ? prev.xp : prev.xp + 15,
        dailyReviewed: exists ? prev.dailyReviewed : prev.dailyReviewed + 1,
      };
    });
  };

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.detail || "Gagal masuk." };
      }
      setUser(data.user);
      setToken(data.access_token);
      window.localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ user: data.user, token: data.access_token })
      );
      await pullProgressFromCloud(data.access_token);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Backend API tidak terjangkau. Jalankan FastAPI di port 8000 untuk login & cloud sync.",
      };
    }
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    target_level: string;
    role: string;
  }) => {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.detail || "Gagal mendaftar." };
      }
      setUser(data.user);
      setToken(data.access_token);
      window.localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ user: data.user, token: data.access_token })
      );
      await pushProgressToCloud(progress, data.access_token);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Backend API tidak terjangkau. Jalankan FastAPI di port 8000 untuk registrasi.",
      };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setSyncStatus("idle");
    setLastSyncedAt(null);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    fetch(`${API_BASE}/auth/logout`, { method: "POST", credentials: "include" }).catch(() => {});
  };

  const syncNow = async () => {
    if (!token) return;
    await pushProgressToCloud(progress, token);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <AppContext.Provider
        value={{
          showRomaji,
          setShowRomaji,
          showFurigana,
          setShowFurigana,
          darkMode,
          setDarkMode,
          progress,
          updateProgress,
          toggleMastered,
          user,
          token,
          syncStatus,
          lastSyncedAt,
          login,
          register,
          logout,
          syncNow,
        }}
      >
        {children}
      </AppContext.Provider>
    </QueryClientProvider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside Providers");
  return ctx;
}
