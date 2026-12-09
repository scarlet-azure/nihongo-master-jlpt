"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  RefreshCw,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import { JLPT_LEVELS } from "@/types/jlpt";

export default function AuthPage() {
  const { user, syncStatus, lastSyncedAt, login, register, logout, syncNow, progress } = useApp();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [targetLevel, setTargetLevel] = useState("N4");
  const [role, setRole] = useState("free");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    if (mode === "login") {
      const res = await login(email, password);
      if (!res.ok) setError(res.error || "Gagal masuk.");
      else setSuccessMsg("Berhasil masuk & progres lokal disinkronkan ke cloud!");
    } else {
      const res = await register({
        name,
        email,
        password,
        target_level: targetLevel,
        role,
      });
      if (!res.ok) setError(res.error || "Gagal mendaftar.");
      else setSuccessMsg("Akun berhasil dibuat & progres tersinkronisasi!");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-lg px-4 pt-6 sm:pt-10 sm:px-6">
        {user ? (
          <div className="space-y-5 rounded-3xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold uppercase text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {user.role === "admin"
                    ? "Super Admin"
                    : user.role === "lpk_admin"
                      ? "Admin / Sensei LPK"
                      : `Pelajar JLPT ${user.target_level}`}
                </span>
                <h1 className="mt-2 text-2xl font-extrabold text-zinc-900 dark:text-white">
                  {user.name}
                </h1>
                <p className="text-xs text-zinc-500">{user.email}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                {syncStatus === "offline" ? (
                  <CloudOff className="h-6 w-6 text-amber-600" />
                ) : (
                  <Cloud className="h-6 w-6" />
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-zinc-50 p-4 text-xs dark:bg-zinc-800/70">
              <div className="flex items-center justify-between">
                <span className="font-bold text-zinc-700 dark:text-zinc-200">
                  Status Sinkronisasi Cloud
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {syncStatus === "syncing"
                    ? "Menyinkronkan..."
                    : syncStatus === "offline"
                      ? "Mode Offline"
                      : "Tersinkronisasi"}
                </span>
              </div>
              <p className="mt-1 text-zinc-500">
                {progress.masteredIds.length} materi dikuasai • {progress.xp} XP • Streak{" "}
                {progress.streakDays} hari
              </p>
              {lastSyncedAt && (
                <p className="mt-1 text-[11px] text-zinc-400">
                  Terakhir sinkron: {new Date(lastSyncedAt).toLocaleString("id-ID")}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={syncNow}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
              >
                <RefreshCw className="h-4 w-4" /> Sinkronkan Sekarang
              </button>
              <button
                onClick={logout}
                className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 dark:border-zinc-700 dark:hover:bg-red-950/40"
              >
                <LogOut className="h-4 w-4" /> Keluar
              </button>
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-zinc-100 pt-4 text-xs dark:border-zinc-800">
              <Link href="/" className="font-semibold text-indigo-600 hover:underline">
                ← Lanjut Belajar
              </Link>
              {user.role === "admin" ? (
                <Link href="/admin" className="font-extrabold text-red-600 hover:underline dark:text-red-400">
                  Buka Super Admin Console →
                </Link>
              ) : (
                <Link href="/sensei" className="font-semibold text-indigo-600 hover:underline">
                  Buka Dashboard Sensei →
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-center">
              <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                {mode === "login" ? "Masuk ke NihongoMaster" : "Buat Akun Baru"}
              </h1>
              <p className="mt-1 text-xs text-zinc-500">
                Simpan progres hafalan, jadwal FSRS, dan riwayat Tryout JLPT lintas perangkat secara otomatis.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                  mode === "login"
                    ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                    : "text-zinc-500"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" /> Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                  mode === "register"
                    ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                    : "text-zinc-500"
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" /> Daftar
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === "register" && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    Nama Lengkap
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 pr-11 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-800 dark:focus:bg-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === "register" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                      Target JLPT
                    </label>
                    <select
                      value={targetLevel}
                      onChange={(e) => setTargetLevel(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm outline-none dark:border-zinc-700 dark:bg-zinc-800"
                    >
                      {JLPT_LEVELS.map((l) => (
                        <option key={l} value={l}>
                          JLPT {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                      Tipe Akun
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm outline-none dark:border-zinc-700 dark:bg-zinc-800"
                    >
                      <option value="free">Pelajar Mandiri</option>
                      <option value="lpk_student">Siswa LPK</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading
                  ? "Memproses..."
                  : mode === "login"
                    ? "Masuk & Sinkronkan Cloud"
                    : "Daftar Sekarang"}
              </button>
            </form>

            {mode === "login" && (
              <div className="mt-5 rounded-2xl border border-zinc-100 bg-zinc-50 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-800/60">
                <p className="font-bold text-zinc-600 dark:text-zinc-300">Akun Demo Cepat:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("budi@lpk.id");
                      setPassword("password123");
                    }}
                    className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-zinc-200 hover:bg-indigo-50 dark:bg-zinc-900 dark:text-indigo-300 dark:ring-zinc-700"
                  >
                    Pelajar (budi@lpk.id)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("sensei@lpk.id");
                      setPassword("password123");
                    }}
                    className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-zinc-200 hover:bg-emerald-50 dark:bg-zinc-900 dark:text-emerald-300 dark:ring-zinc-700"
                  >
                    Sensei LPK (sensei@lpk.id)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
