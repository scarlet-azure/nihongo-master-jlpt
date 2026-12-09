"use client";

import {
  BarChart3,
  BookA,
  BookOpenText,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  LogOut,
  PenTool,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import { AdminContentTab } from "@/components/admin/AdminContentTab";
import { AdminUsersTab } from "@/components/admin/AdminUsersTab";
import { JLPT_LEVELS } from "@/types/jlpt";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

type AdminTab = "overview" | "users" | "vocabularies" | "kanjis" | "grammars" | "questions";

interface AdminOverviewData {
  counts: {
    users: number;
    vocab: number;
    kanji: number;
    grammar: number;
    questions: number;
    tryouts: number;
    tryout_pass_rate: number;
  };
  users_by_role: Record<string, number>;
  content_by_level: Record<
    string,
    { vocab: number; kanji: number; grammar: number; questions: number }
  >;
  recent_users: {
    id: number;
    name: string;
    email: string;
    role: string;
    target_level: string;
    xp: number;
  }[];
  recent_tryouts: {
    id: number;
    jlpt_level: string;
    total_scaled_score: number;
    passed: boolean;
  }[];
}

export default function AdminPortalPage() {
  const { user, token, login, logout } = useApp();
  const isSuperAdmin = user?.role === "admin" && !!token;

  const [tab, setTab] = useState<AdminTab>("overview");
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);

  // Admin Login Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadOverview = useCallback(async () => {
    if (!token || user?.role !== "admin") return;
    try {
      const res = await fetch(`${API_BASE}/admin/overview`, {
        headers: { Authorization: `Bearer ${token}` },
        credentials: "include",
      });
      if (res.ok) setOverview(await res.json());
    } catch {
      // ignore offline
    }
  }, [token, user?.role]);

  useEffect(() => {
    if (isSuperAdmin) void loadOverview();
  }, [isSuperAdmin, loadOverview]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setLoginError(res.error || "Email atau kata sandi salah.");
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="min-h-screen pb-24 md:pb-16">
        <Navbar />
        <main className="mx-auto max-w-md px-4 pt-12 sm:px-6">
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-900 text-white shadow-sm">
              <ShieldCheck className="h-7 w-7 text-amber-400" />
            </div>

            <div className="mt-4 text-center">
              <span className="rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-red-700 dark:bg-red-950/60 dark:text-red-300">
                Restricted Area
              </span>
              <h1 className="mt-2 text-2xl font-black text-zinc-900 dark:text-white">
                Super Admin Console
              </h1>
              <p className="mt-1 text-xs text-zinc-500">
                Masuk dengan akun <strong>Super Admin</strong> untuk mengelola pengguna, paket Pro/LPK, serta materi JLPT (Kosakata, Kanji, Bunpou, &amp; Bank Soal).
              </p>
            </div>

            {user && user.role !== "admin" && (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-center text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                <p>
                  Kamu sedang login sebagai <strong>{user.email}</strong> (role:{" "}
                  <code>{user.role}</code>), bukan Super Admin.
                </p>
                <button
                  type="button"
                  onClick={logout}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-1.5 font-bold text-white hover:bg-amber-700"
                >
                  <LogOut className="h-3.5 w-3.5" /> Keluar &amp; Login sebagai Admin
                </button>
              </div>
            )}

            {loginError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {loginError}
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  Email Admin
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@belajarjepang.id"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  Kata Sandi Admin
                </label>
                <div className="relative">
                  <input
                    required
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi admin"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 pr-11 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-zinc-400 hover:text-zinc-700"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-700"
              >
                <Lock className="h-4 w-4" />
                {submitting ? "Memverifikasi..." : "Masuk ke Admin Console"}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "users", label: "Users", icon: Users },
    { id: "vocabularies", label: "Kosakata", icon: BookA },
    { id: "kanjis", label: "Kanji", icon: PenTool },
    { id: "grammars", label: "Bunpou", icon: BookOpenText },
    { id: "questions", label: "Bank Soal", icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Top Admin Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-md">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-amber-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                Super Admin Console • belajarjepang.id
              </span>
              <h1 className="text-xl font-black sm:text-2xl">
                Selamat Datang, {user.name}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            <LogOut className="h-4 w-4" /> Keluar Admin
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                tab === id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* TAB: OVERVIEW */}
        {tab === "overview" && overview && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              {[
                { label: "Total Users", val: overview.counts.users, sub: `${overview.users_by_role.pro || 0} Pro • ${overview.users_by_role.lpk_student || 0} LPK` },
                { label: "Kosakata", val: overview.counts.vocab, sub: "Database aktif" },
                { label: "Kanji", val: overview.counts.kanji, sub: "N5 – N1" },
                { label: "Bunpou & Soal", val: overview.counts.grammar + overview.counts.questions, sub: `${overview.counts.grammar} pola • ${overview.counts.questions} soal` },
                { label: "Tryout JLPT", val: overview.counts.tryouts, sub: `Lulus ${overview.counts.tryout_pass_rate}%` },
              ].map((c) => (
                <div
                  key={c.label}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <p className="text-xs font-semibold text-zinc-500">{c.label}</p>
                  <p className="mt-1.5 text-3xl font-black text-zinc-900 dark:text-white">{c.val}</p>
                  <p className="mt-1 text-[11px] text-zinc-400">{c.sub}</p>
                </div>
              ))}
            </div>

            {/* Content Coverage by Level */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                Distribusi Materi per Level JLPT
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-5">
                {JLPT_LEVELS.map((lvl) => {
                  const row = overview.content_by_level[lvl] || {
                    vocab: 0,
                    kanji: 0,
                    grammar: 0,
                    questions: 0,
                  };
                  return (
                    <div
                      key={lvl}
                      className="rounded-2xl bg-zinc-50 p-4 text-xs dark:bg-zinc-800/60"
                    >
                      <p className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                        JLPT {lvl}
                      </p>
                      <ul className="mt-2 space-y-1 text-zinc-600 dark:text-zinc-300">
                        <li>Kosakata: <strong>{row.vocab}</strong></li>
                        <li>Kanji: <strong>{row.kanji}</strong></li>
                        <li>Bunpou: <strong>{row.grammar}</strong></li>
                        <li>Bank Soal: <strong>{row.questions}</strong></li>
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Users & Tryouts */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-sm font-extrabold">User Terbaru</h2>
                <div className="mt-3 divide-y divide-zinc-100 text-xs dark:divide-zinc-800">
                  {overview.recent_users.map((u) => (
                    <div key={u.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-bold text-zinc-900 dark:text-white">{u.name}</p>
                        <p className="text-[11px] text-zinc-500">{u.email}</p>
                      </div>
                      <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-bold uppercase text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {u.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="flex items-center gap-1.5 text-sm font-extrabold">
                  <Trophy className="h-4 w-4 text-amber-500" /> Riwayat Tryout Terbaru
                </h2>
                <div className="mt-3 divide-y divide-zinc-100 text-xs dark:divide-zinc-800">
                  {overview.recent_tryouts.length === 0 ? (
                    <p className="py-6 text-center text-zinc-400">Belum ada data tryout.</p>
                  ) : (
                    overview.recent_tryouts.map((t) => (
                      <div key={t.id} className="flex items-center justify-between py-2.5">
                        <span className="font-bold">
                          Tryout #{t.id} • JLPT {t.jlpt_level}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            t.passed
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                          }`}
                        >
                          {t.total_scaled_score}/180 {t.passed ? "✓" : "✗"}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: USERS */}
        {tab === "users" && (
          <AdminUsersTab token={token} currentAdminId={user.id} onMutated={loadOverview} />
        )}

        {/* TABS: MATERI CMS */}
        {(tab === "vocabularies" ||
          tab === "kanjis" ||
          tab === "grammars" ||
          tab === "questions") && (
          <AdminContentTab key={tab} token={token} cmsType={tab} onMutated={loadOverview} />
        )}
      </main>
    </div>
  );
}
