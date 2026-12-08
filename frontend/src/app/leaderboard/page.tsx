"use client";

import Link from "next/link";
import { Award, Crown, Flame, Medal, Sparkles, Trophy, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import { JLPT_LEVELS, type JlptLevel } from "@/types/jlpt";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface LeaderboardEntry {
  rank: number;
  id: number | string;
  display_name: string;
  target_level: string;
  role: string;
  xp: number;
  streak_days: number;
  best_tryout: number;
  league: { id: string; name: string; jp: string };
  is_me?: boolean;
}

const LEAGUES = [
  { id: "sakura", name: "Sakura", jp: "桜", minXp: 0, color: "from-pink-500 to-rose-500", badge: "bg-pink-100 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300" },
  { id: "samurai", name: "Samurai", jp: "侍", minXp: 300, color: "from-sky-500 to-indigo-600", badge: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300" },
  { id: "daimyo", name: "Daimyo", jp: "大名", minXp: 800, color: "from-violet-500 to-purple-700", badge: "bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300" },
  { id: "shogun", name: "Shogun", jp: "将軍", minXp: 1500, color: "from-amber-500 to-red-600", badge: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300" },
];

function getLeague(xp: number) {
  if (xp >= 1500) return LEAGUES[3];
  if (xp >= 800) return LEAGUES[2];
  if (xp >= 300) return LEAGUES[1];
  return LEAGUES[0];
}

const FALLBACK_ENTRIES: LeaderboardEntry[] = [
  { rank: 1, id: 101, display_name: "Raka P.", target_level: "N2", role: "pro", xp: 1840, streak_days: 22, best_tryout: 148, league: { id: "shogun", name: "Shogun", jp: "将軍" } },
  { rank: 2, id: 102, display_name: "Budi S.", target_level: "N4", role: "lpk_student", xp: 1280, streak_days: 14, best_tryout: 132, league: { id: "daimyo", name: "Daimyo", jp: "大名" } },
  { rank: 3, id: 103, display_name: "Siti R.", target_level: "N3", role: "lpk_student", xp: 980, streak_days: 9, best_tryout: 114, league: { id: "daimyo", name: "Daimyo", jp: "大名" } },
  { rank: 4, id: 104, display_name: "Dewi L.", target_level: "N5", role: "lpk_student", xp: 620, streak_days: 6, best_tryout: 120, league: { id: "samurai", name: "Samurai", jp: "侍" } },
  { rank: 5, id: 105, display_name: "Fajar N.", target_level: "N4", role: "free", xp: 450, streak_days: 5, best_tryout: 96, league: { id: "samurai", name: "Samurai", jp: "侍" } },
  { rank: 6, id: 106, display_name: "Andi P.", target_level: "N4", role: "lpk_student", xp: 340, streak_days: 2, best_tryout: 72, league: { id: "samurai", name: "Samurai", jp: "侍" } },
  { rank: 7, id: 107, display_name: "Nadia K.", target_level: "N5", role: "free", xp: 185, streak_days: 3, best_tryout: 88, league: { id: "sakura", name: "Sakura", jp: "桜" } },
];

export default function LeaderboardPage() {
  const { user, token, progress } = useApp();
  const [scope, setScope] = useState<"all" | "lpk">("all");
  const [level, setLevel] = useState<"ALL" | JlptLevel>("ALL");
  const [rawEntries, setRawEntries] = useState<LeaderboardEntry[]>(FALLBACK_ENTRIES);

  useEffect(() => {
    let cancelled = false;
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    fetch(`${API_BASE}/leaderboard?scope=${scope}&level=${level}`, {
      headers,
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled && Array.isArray(data.entries) && data.entries.length > 0) {
          setRawEntries(data.entries);
        }
      })
      .catch(() => {
        if (cancelled) return;
        const filtered = FALLBACK_ENTRIES.filter((e) => {
          if (scope === "lpk" && e.role !== "lpk_student") return false;
          if (level !== "ALL" && e.target_level !== level) return false;
          return true;
        });
        setRawEntries(filtered);
      });

    return () => {
      cancelled = true;
    };
  }, [scope, level, token]);

  // Merge local user's live XP so guest & logged-in learners always see themselves live!
  const entries = useMemo(() => {
    const myBestTryout = progress.tryoutHistory.reduce(
      (max, h) => Math.max(max, h.total_scaled_score),
      0
    );
    const hasMe = rawEntries.some((e) => e.is_me);
    const list = rawEntries.map((e) =>
      e.is_me
        ? {
            ...e,
            xp: Math.max(e.xp, progress.xp),
            streak_days: Math.max(e.streak_days, progress.streakDays),
            best_tryout: Math.max(e.best_tryout, myBestTryout),
            league: getLeague(Math.max(e.xp, progress.xp)),
          }
        : e
    );

    if (!hasMe) {
      const myLeague = getLeague(progress.xp);
      list.push({
        rank: 0,
        id: "me-local",
        display_name: user ? `${user.name} (Kamu)` : "Kamu (Tamu)",
        target_level: user?.target_level || "N5",
        role: user?.role || "free",
        xp: progress.xp,
        streak_days: progress.streakDays,
        best_tryout: myBestTryout,
        league: { id: myLeague.id, name: myLeague.name, jp: myLeague.jp },
        is_me: true,
      });
    }

    return list
      .sort((a, b) => b.xp - a.xp || b.streak_days - a.streak_days)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [rawEntries, progress.xp, progress.streakDays, progress.tryoutHistory, user]);

  const myEntry = entries.find((e) => e.is_me);
  const myLeague = getLeague(myEntry?.xp ?? progress.xp);
  const nextLeague = LEAGUES[LEAGUES.findIndex((l) => l.id === myLeague.id) + 1];
  const nextPct = nextLeague
    ? Math.min(
        100,
        Math.round((((myEntry?.xp ?? 0) - myLeague.minXp) / (nextLeague.minXp - myLeague.minXp)) * 100)
      )
    : 100;

  const top3 = entries.slice(0, 3);

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              <Trophy className="h-3.5 w-3.5" /> Liga Belajar JLPT Indonesia
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-zinc-900 sm:text-3xl dark:text-white">
              Leaderboard XP &amp; Liga Pejuang Jepang
            </h1>
            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
              Kumpulkan XP dari Flashcard, FSRS, Konjugasi, Ruang Baca Dokkai, dan Tryout untuk naik ke Liga <strong>Shogun (将軍)</strong>!
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setScope("all")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                scope === "all"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500"
              }`}
            >
              <Trophy className="h-3.5 w-3.5" /> Nasional
            </button>
            <button
              type="button"
              onClick={() => setScope("lpk")}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                scope === "lpk"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500"
              }`}
            >
              <Users className="h-3.5 w-3.5" /> Liga LPK
            </button>
          </div>
        </div>

        {/* My Current Rank & League Progression Banner */}
        <section className={`rounded-3xl bg-gradient-to-r p-6 text-white shadow-md ${myLeague.color}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest opacity-85">
                Liga Kamu Saat Ini
              </p>
              <h2 className="mt-1 flex items-center gap-2 text-2xl font-black sm:text-3xl">
                <span>Liga {myLeague.name}</span>
                <span className="font-jp rounded-xl bg-white/20 px-2.5 py-0.5 text-lg">
                  {myLeague.jp}
                </span>
              </h2>
              <p className="mt-1 text-xs opacity-90">
                Peringkat <strong>#{myEntry?.rank ?? "-"}</strong> •{" "}
                <strong>{myEntry?.xp ?? progress.xp} XP</strong> • Streak{" "}
                <strong>{progress.streakDays} hari</strong>
              </p>
            </div>

            {!user && (
              <Link
                href="/auth"
                className="rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-zinc-900 shadow-xs transition hover:bg-zinc-100"
              >
                Masuk untuk Simpan Peringkat →
              </Link>
            )}
          </div>

          {nextLeague ? (
            <div className="mt-4">
              <div className="flex justify-between text-[11px] font-bold opacity-90">
                <span>Menuju Liga {nextLeague.name} ({nextLeague.jp})</span>
                <span>
                  {Math.max(0, nextLeague.minXp - (myEntry?.xp ?? 0))} XP lagi
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-black/20">
                <div
                  className="h-full rounded-full bg-white transition-all"
                  style={{ width: `${nextPct}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs font-bold">
              👑 Kamu telah mencapai liga tertinggi: Shogun (将軍)!
            </p>
          )}
        </section>

        {/* Level Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", ...JLPT_LEVELS] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                level === lvl
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {lvl === "ALL" ? "Semua Level" : `Target ${lvl}`}
            </button>
          ))}
        </div>

        {/* Top 3 Podium */}
        {top3.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-3">
            {top3.map((item, idx) => {
              const medalColors = [
                "border-amber-300 bg-gradient-to-b from-amber-50 to-white dark:border-amber-700/70 dark:from-amber-950/30 dark:to-zinc-900",
                "border-zinc-300 bg-gradient-to-b from-zinc-50 to-white dark:border-zinc-700 dark:from-zinc-800/40 dark:to-zinc-900",
                "border-orange-300 bg-gradient-to-b from-orange-50 to-white dark:border-orange-800/60 dark:from-orange-950/30 dark:to-zinc-900",
              ];
              return (
                <div
                  key={item.id}
                  className={`relative flex flex-col items-center rounded-3xl border p-5 text-center shadow-xs ${medalColors[idx]}`}
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-xs ${
                      idx === 0 ? "bg-amber-500" : idx === 1 ? "bg-zinc-500" : "bg-orange-500"
                    }`}
                  >
                    {idx === 0 ? <Crown className="h-6 w-6" /> : <Medal className="h-6 w-6" />}
                  </div>
                  <span className="mt-2 text-xs font-black text-zinc-400">#{item.rank}</span>
                  <p className="mt-0.5 text-base font-extrabold text-zinc-900 dark:text-white">
                    {item.display_name}
                  </p>
                  <span className="mt-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    JLPT {item.target_level} • {item.league.name} ({item.league.jp})
                  </span>
                  <p className="mt-3 flex items-center gap-1 text-xl font-black text-emerald-600 dark:text-emerald-400">
                    <Sparkles className="h-4 w-4" /> {item.xp} XP
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-[11px] font-semibold text-zinc-500">
                    <span className="inline-flex items-center gap-0.5 text-amber-600">
                      <Flame className="h-3 w-3 fill-current" /> {item.streak_days}h
                    </span>
                    {item.best_tryout > 0 && (
                      <span className="inline-flex items-center gap-0.5">
                        <Award className="h-3 w-3 text-indigo-500" /> {item.best_tryout}/180
                      </span>
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Full Ranking List */}
        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {entries.map((item) => {
              const leagueStyle =
                LEAGUES.find((l) => l.id === item.league.id)?.badge || LEAGUES[0].badge;
              return (
                <div
                  key={item.id}
                  className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 ${
                    item.is_me
                      ? "bg-indigo-50/70 dark:bg-indigo-950/40"
                      : "hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                        item.rank <= 3
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                          : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                      }`}
                    >
                      #{item.rank}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">
                          {item.display_name}
                        </p>
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${leagueStyle}`}>
                          {item.league.name} {item.league.jp}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500">
                        Target JLPT {item.target_level}
                        {item.best_tryout > 0 ? ` • Tryout Terbaik: ${item.best_tryout}/180` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-bold">
                    <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                      <Flame className="h-3.5 w-3.5 fill-current" /> {item.streak_days}h
                    </span>
                    <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {item.xp} XP
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
