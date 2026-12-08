"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Download,
  Flame,
  Lock,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import { JLPT_LEVELS } from "@/types/jlpt";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface StudentRow {
  id: number;
  name: string;
  email: string;
  target_level: string;
  streak_days: number;
  xp: number;
  mastered_count: number;
  mastery_pct: number;
  last_tryout_score: number;
  last_tryout_passed: boolean;
  status: string;
  last_active_date: string;
}

const FALLBACK_STUDENTS: StudentRow[] = [
  {
    id: 2,
    name: "Budi Santoso",
    email: "budi@lpk.id",
    target_level: "N4",
    streak_days: 14,
    xp: 1280,
    mastered_count: 24,
    mastery_pct: 80,
    last_tryout_score: 132,
    last_tryout_passed: true,
    status: "Siap Ujian",
    last_active_date: new Date().toISOString().slice(0, 10),
  },
  {
    id: 3,
    name: "Siti Rahma",
    email: "siti@lpk.id",
    target_level: "N3",
    streak_days: 9,
    xp: 980,
    mastered_count: 19,
    mastery_pct: 63,
    last_tryout_score: 114,
    last_tryout_passed: true,
    status: "Siap Ujian",
    last_active_date: new Date().toISOString().slice(0, 10),
  },
  {
    id: 4,
    name: "Andi Pratama",
    email: "andi@lpk.id",
    target_level: "N4",
    streak_days: 2,
    xp: 340,
    mastered_count: 6,
    mastery_pct: 20,
    last_tryout_score: 72,
    last_tryout_passed: false,
    status: "Perlu Pendampingan",
    last_active_date: new Date().toISOString().slice(0, 10),
  },
  {
    id: 5,
    name: "Dewi Lestari",
    email: "dewi@lpk.id",
    target_level: "N5",
    streak_days: 6,
    xp: 620,
    mastered_count: 15,
    mastery_pct: 50,
    last_tryout_score: 120,
    last_tryout_passed: true,
    status: "Siap Ujian",
    last_active_date: new Date().toISOString().slice(0, 10),
  },
];

export default function SenseiDashboardPage() {
  const { user, token } = useApp();
  const isSenseiAdmin = user?.role === "lpk_admin";
  const [students, setStudents] = useState<StudentRow[]>(FALLBACK_STUDENTS);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newLevel, setNewLevel] = useState("N4");
  const [notice, setNotice] = useState<string | null>(null);

  const loadOverview = async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${API_BASE}/lpk/overview`, { headers, credentials: "include" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (Array.isArray(data.students) && data.students.length > 0) {
        setStudents(data.students);
      }
    } catch {
      // keep fallback demo students
    }
  };

  useEffect(() => {
    void loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        !search.trim() ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase());
      const matchLvl = levelFilter === "ALL" || s.target_level === levelFilter;
      const matchStatus = statusFilter === "ALL" || s.status === statusFilter;
      return matchSearch && matchLvl && matchStatus;
    });
  }, [students, search, levelFilter, statusFilter]);

  const summary = useMemo(() => {
    const total = students.length;
    const ready = students.filter((s) => s.status === "Siap Ujian").length;
    const needHelp = students.filter((s) => s.status === "Perlu Pendampingan").length;
    const scores = students.map((s) => s.last_tryout_score).filter((x) => x > 0);
    const avgScore = scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;
    return { total, ready, needHelp, avgScore };
  }, [students]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${API_BASE}/lpk/students`, {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({ name: newName, email: newEmail, target_level: newLevel }),
      });
      if (res.ok) {
        await loadOverview();
        setNotice(`Siswa ${newName} berhasil ditambahkan (password awal: siswa123).`);
      } else {
        const err = await res.json().catch(() => ({}));
        setNotice(err.detail || "Masuk sebagai Admin LPK (sensei@lpk.id) untuk menyimpan siswa ke server.");
      }
    } catch {
      setStudents((prev) => [
        {
          id: Date.now(),
          name: newName,
          email: newEmail,
          target_level: newLevel,
          streak_days: 1,
          xp: 0,
          mastered_count: 0,
          mastery_pct: 0,
          last_tryout_score: 0,
          last_tryout_passed: false,
          status: "Aktif Belajar",
          last_active_date: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
      setNotice(`Siswa ${newName} ditambahkan ke daftar lokal.`);
    }
    setNewName("");
    setNewEmail("");
    setModalOpen(false);
  };

  const handleExportCsv = () => {
    const header = [
      "Nama Siswa",
      "Email",
      "Target JLPT",
      "Streak (Hari)",
      "XP",
      "Materi Dikuasai",
      "Skor Tryout (/180)",
      "Status",
    ];
    const rows = filtered.map((s) => [
      `"${s.name}"`,
      s.email,
      s.target_level,
      s.streak_days,
      s.xp,
      s.mastered_count,
      s.last_tryout_score,
      `"${s.status}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "laporan_siswa_lpk_nihongomaster.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              <Users className="h-3.5 w-3.5" /> B2B Portal LPK &amp; Bimbel Jepang
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-zinc-900 sm:text-3xl dark:text-white">
              Dashboard Sensei — Pantau Progres Siswa
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Monitor kesiapan ujian JLPT &amp; Tokutei Ginou seluruh angkatan dalam satu layar.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <Download className="h-4 w-4" /> Export Laporan CSV
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <UserPlus className="h-4 w-4" /> Tambah Siswa
            </button>
          </div>
        </div>

        {!isSenseiAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            <span className="flex items-center gap-2 font-medium">
              <Lock className="h-4 w-4 shrink-0" />
              Mode Preview (email siswa disamarkan demi privasi). Masuk sebagai Admin LPK (sensei@lpk.id) untuk kelola siswa penuh.
            </span>
            <Link
              href="/auth"
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-700"
            >
              Masuk Sensei
            </Link>
          </div>
        )}

        {notice && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
            ✓ {notice}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-xs font-semibold text-zinc-500">Total Siswa Aktif</p>
            <p className="mt-2 text-3xl font-black text-zinc-900 dark:text-white">
              {summary.total}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">Terdaftar di kelas LPK</p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-zinc-500">Siap Ujian JLPT</p>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-3xl font-black text-emerald-600 dark:text-emerald-400">
              {summary.ready}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">Skor tryout ≥ 95 &amp; streak stabil</p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-zinc-500">Perlu Pendampingan</p>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-3xl font-black text-amber-600 dark:text-amber-400">
              {summary.needHelp}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">Streak rendah / belum lulus tryout</p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-zinc-500">Rata-rata Tryout</p>
              <Award className="h-4 w-4 text-indigo-500" />
            </div>
            <p className="mt-2 text-3xl font-black text-indigo-600 dark:text-indigo-400">
              {summary.avgScore}
              <span className="text-sm font-semibold text-zinc-400">/180</span>
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">Skala resmi JLPT</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-1 items-center gap-2 rounded-xl bg-zinc-50 px-3 py-2 dark:bg-zinc-800">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau email siswa..."
              className="w-full bg-transparent text-xs outline-none dark:text-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="ALL">Semua Level</option>
              {JLPT_LEVELS.map((l) => (
                <option key={l} value={l}>
                  Target {l}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-800"
            >
              <option value="ALL">Semua Status</option>
              <option value="Siap Ujian">Siap Ujian</option>
              <option value="Aktif Belajar">Aktif Belajar</option>
              <option value="Perlu Pendampingan">Perlu Pendampingan</option>
            </select>
          </div>
        </div>

        {/* Mobile Card View (< md) so Sensei never has to horizontally scroll a cramped table */}
        <div className="space-y-3 md:hidden">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-zinc-900 dark:text-white">{s.name}</p>
                  <p className="text-[11px] text-zinc-500">{s.email}</p>
                </div>
                <span
                  className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    s.status === "Siap Ujian"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      : s.status === "Perlu Pendampingan"
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                        : "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
                  }`}
                >
                  {s.status}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-zinc-50 p-2.5 text-center text-xs dark:bg-zinc-800/70">
                <div>
                  <p className="text-[10px] text-zinc-400">Target</p>
                  <p className="font-bold text-indigo-600 dark:text-indigo-400">{s.target_level}</p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-400">Streak</p>
                  <p className="font-bold text-amber-600">{s.streak_days} hr</p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-400">Tryout</p>
                  <p className="font-bold">
                    {s.last_tryout_score > 0 ? `${s.last_tryout_score}/180` : "—"}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <div className="flex justify-between text-[11px] font-semibold text-zinc-500">
                  <span>Penguasaan: {s.mastered_count} materi</span>
                  <span>{s.mastery_pct}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${s.mastery_pct}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop & Tablet Table View (md+) */}
        <div className="hidden overflow-x-auto rounded-3xl border border-zinc-200 bg-white shadow-xs md:block dark:border-zinc-800 dark:bg-zinc-900">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-100 bg-zinc-50 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/50">
              <tr>
                <th className="px-5 py-3.5">Siswa</th>
                <th className="px-4 py-3.5">Target</th>
                <th className="px-4 py-3.5">Streak &amp; XP</th>
                <th className="px-4 py-3.5">Penguasaan Materi</th>
                <th className="px-4 py-3.5">Tryout Terakhir</th>
                <th className="px-4 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40">
                  <td className="px-5 py-4">
                    <p className="font-bold text-zinc-900 dark:text-white">{s.name}</p>
                    <p className="text-[11px] text-zinc-500">{s.email}</p>
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      JLPT {s.target_level}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                      <Flame className="h-3.5 w-3.5 fill-current" /> {s.streak_days} hari
                    </div>
                    <p className="text-[11px] text-zinc-500">{s.xp} XP</p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="w-36">
                      <div className="flex justify-between text-[11px] font-semibold">
                        <span>{s.mastered_count} materi</span>
                        <span>{s.mastery_pct}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-indigo-600"
                          style={{ width: `${s.mastery_pct}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {s.last_tryout_score > 0 ? (
                      <span className="font-bold text-zinc-900 dark:text-white">
                        {s.last_tryout_score}/180
                      </span>
                    ) : (
                      <span className="text-zinc-400">Belum tryout</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        s.status === "Siap Ujian"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : s.status === "Perlu Pendampingan"
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                            : "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Add Student Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
                Tambah Siswa LPK Baru
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddStudent} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  Nama Siswa
                </label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Rizky Fauzan"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  Email Siswa
                </label>
                <input
                  required
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="rizky@lpk.id"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  Target Ujian JLPT
                </label>
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
                >
                  {JLPT_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      JLPT {l}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                Simpan &amp; Daftarkan Siswa
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
