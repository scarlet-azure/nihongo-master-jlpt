"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bot,
  Briefcase,
  CalendarDays,
  ChevronDown,
  Cloud,
  Crown,
  Flame,
  GraduationCap,
  Languages,
  Medal,
  Menu,
  Mic,
  Moon,
  Newspaper,
  Repeat2,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trophy,
  UserCircle2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/components/Providers";
import { LOCAL_DATASET } from "@/lib/api";

const PRIMARY_NAV = [
  { href: "/", label: "Belajar", icon: BookOpen },
  { href: "/kana", label: "Kana", icon: Languages },
  { href: "/tryout", label: "Tryout", icon: Trophy },
  { href: "/ai-sensei", label: "AI Sensei", icon: Bot },
];

const SECONDARY_NAV = [
  { href: "/dokkai", label: "Ruang Baca (Dokkai)", icon: Newspaper, desc: "Bacaan N5–N1 klik kata → FSRS" },
  { href: "/katsuyou", label: "Konjugasi (Katsuyou)", icon: Repeat2, desc: "Latihan bentuk て・ない・た・可能・受身" },
  { href: "/shadowing", label: "Shadowing Bicara", icon: Mic, desc: "Latihan pelafalan mikrofon ja-JP" },
  { href: "/study-plan", label: "Study Plan & Countdown", icon: CalendarDays, desc: "Jadwal harian menuju ujian JLPT" },
  { href: "/leaderboard", label: "Leaderboard XP", icon: Medal, desc: "Liga Sakura → Shogun & peringkat LPK" },
  { href: "/tokutei", label: "Tokutei Ginou & Mensetsu", icon: Briefcase, desc: "Kosakata kerja Jepang & wawancara" },
  { href: "/placement", label: "Tes Level (5 Mnt)", icon: GraduationCap, desc: "Ukur estimasi JLPT N5–N1" },
  { href: "/sensei", label: "Dashboard LPK", icon: Users, desc: "Portal Sensei & laporan siswa" },
  { href: "/pricing", label: "Paket Pro & LPK", icon: Crown, desc: "Upgrade akses penuh" },
];

const MOBILE_BOTTOM_NAV = [
  { href: "/", label: "Belajar", icon: BookOpen },
  { href: "/kana", label: "Kana", icon: Languages },
  { href: "/tryout", label: "Tryout", icon: Trophy },
  { href: "/ai-sensei", label: "AI Sensei", icon: Bot },
];

export function Navbar() {
  const pathname = usePathname();
  const {
    showRomaji,
    setShowRomaji,
    showFurigana,
    setShowFurigana,
    darkMode,
    setDarkMode,
    progress,
    user,
    syncStatus,
  } = useApp();

  const [searchOpen, setSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [displayOpen, setDisplayOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState("");

  const moreRef = useRef<HTMLDivElement | null>(null);
  const displayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setMoreOpen(false);
        setDisplayOpen(false);
        setDrawerOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
      if (displayRef.current && !displayRef.current.contains(e.target as Node)) {
        setDisplayOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setMoreOpen(false);
    setDisplayOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { vocabs: [], kanjis: [], grammars: [] };
    return {
      vocabs: LOCAL_DATASET.vocabularies
        .filter(
          (v) =>
            v.word.toLowerCase().includes(q) ||
            v.reading.toLowerCase().includes(q) ||
            v.romaji.toLowerCase().includes(q) ||
            v.meaning_id.toLowerCase().includes(q)
        )
        .slice(0, 6),
      kanjis: LOCAL_DATASET.kanjis
        .filter((k) => k.character.includes(q) || k.meaning_id.toLowerCase().includes(q))
        .slice(0, 4),
      grammars: LOCAL_DATASET.grammars
        .filter(
          (g) => g.pattern.toLowerCase().includes(q) || g.meaning_id.toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [query]);

  const isSecondaryActive = SECONDARY_NAV.some((item) => item.href === pathname);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-3 sm:h-16 sm:px-6">
          {/* Left: Brand + Primary Nav (guaranteed zero overlap at all widths) */}
          <div className="flex shrink-0 items-center gap-4 xl:gap-6">
            <Link href="/" className="flex shrink-0 items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-indigo-700 font-jp text-lg font-bold text-white shadow-xs">
                日
              </div>
              <div className="leading-tight">
                <span className="block text-[15px] font-extrabold tracking-tight text-zinc-900 sm:text-base dark:text-white">
                  Nihongo<span className="text-red-600 dark:text-red-400">Master</span>
                </span>
                <span className="hidden text-[10px] font-medium text-zinc-500 sm:block dark:text-zinc-400">
                  JLPT N5 – N1 Indonesia
                </span>
              </div>
            </Link>

            {/* Desktop Navigation (lg+) — compact 4 primary + Lainnya dropdown */}
            <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navigasi Utama">
              {PRIMARY_NAV.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[13px] font-semibold transition xl:px-3 xl:text-sm ${
                      active
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {label}
                  </Link>
                );
              })}

              <div className="relative" ref={moreRef}>
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  className={`flex items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-2 text-[13px] font-semibold transition xl:px-3 xl:text-sm ${
                    isSecondaryActive || moreOpen
                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  Lainnya
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${moreOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {moreOpen && (
                  <div className="absolute top-full left-0 mt-2 max-h-[75vh] w-72 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                    {SECONDARY_NAV.map(({ href, label, desc, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        className={`flex items-start gap-3 rounded-xl p-2.5 transition ${
                          pathname === href
                            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                            : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        }`}
                      >
                        <div className="mt-0.5 rounded-lg bg-zinc-100 p-1.5 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-zinc-900 dark:text-white">{label}</p>
                          <p className="text-[11px] text-zinc-500">{desc}</p>
                        </div>
                      </Link>
                    ))}
                    {user?.role === "admin" && (
                      <Link
                        href="/admin"
                        className="mt-1 flex items-start gap-3 rounded-xl border-t border-zinc-100 p-2.5 pt-3 text-red-600 transition hover:bg-red-50 dark:border-zinc-800 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        <div className="mt-0.5 rounded-lg bg-red-100 p-1.5 text-red-600 dark:bg-red-950 dark:text-red-400">
                          <ShieldCheck className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold">Super Admin Console</p>
                          <p className="text-[11px] opacity-80">Kelola users &amp; materi CMS</p>
                        </div>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Right: Clean, non-crowded utility actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Search button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 text-xs font-medium text-zinc-500 transition hover:border-indigo-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
              aria-label="Cari materi"
              title="Pencarian Cepat (Ctrl+K)"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="hidden xl:inline">Cari...</span>
              <kbd className="hidden rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 2xl:inline dark:bg-zinc-800 dark:text-zinc-300">
                Ctrl K
              </kbd>
            </button>

            {/* Unified Display Settings Popover (かな / ABC / Dark Mode) — keeps navbar super clean! */}
            <div className="relative" ref={displayRef}>
              <button
                type="button"
                onClick={() => setDisplayOpen((v) => !v)}
                className={`flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition ${
                  displayOpen
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                    : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
                aria-label="Pengaturan Tampilan"
                title="Pengaturan Furigana, Romaji & Tema"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">かな/ABC</span>
              </button>

              {displayOpen && (
                <div className="absolute top-full right-0 mt-2 w-60 space-y-2 rounded-2xl border border-zinc-200 bg-white p-3 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Tampilan Belajar
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowFurigana(!showFurigana)}
                    className="flex w-full items-center justify-between rounded-xl bg-zinc-50 px-3 py-2 text-xs font-semibold hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                  >
                    <span>Furigana (かな)</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        showFurigana
                          ? "bg-indigo-600 text-white"
                          : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {showFurigana ? "ON" : "OFF"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRomaji(!showRomaji)}
                    className="flex w-full items-center justify-between rounded-xl bg-zinc-50 px-3 py-2 text-xs font-semibold hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                  >
                    <span>Romaji (ABC)</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        showRomaji
                          ? "bg-indigo-600 text-white"
                          : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {showRomaji ? "ON" : "OFF"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDarkMode(!darkMode)}
                    className="flex w-full items-center justify-between rounded-xl bg-zinc-50 px-3 py-2 text-xs font-semibold hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                  >
                    <span className="flex items-center gap-1.5">
                      {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                      Mode Gelap
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        darkMode
                          ? "bg-indigo-600 text-white"
                          : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {darkMode ? "ON" : "OFF"}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Streak badge (md+) */}
            <div
              className="hidden h-9 items-center gap-1 rounded-xl bg-amber-50 px-2.5 text-xs font-bold text-amber-700 md:flex dark:bg-amber-950/50 dark:text-amber-300"
              title={`Streak ${progress.streakDays} hari • ${progress.xp} XP`}
            >
              <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              <span>{progress.streakDays}h</span>
            </div>

            {/* Auth / Account */}
            <Link
              href="/auth"
              className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-bold transition ${
                pathname === "/auth"
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              }`}
              title="Akun & Sinkronisasi Cloud"
            >
              {user ? (
                <>
                  <Cloud
                    className={`h-4 w-4 shrink-0 ${
                      syncStatus === "synced" ? "text-emerald-500" : "text-indigo-500"
                    }`}
                  />
                  <span className="hidden max-w-[76px] truncate sm:inline">
                    {user.name.split(" ")[0]}
                  </span>
                </>
              ) : (
                <>
                  <UserCircle2 className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">Masuk</span>
                </>
              )}
            </Link>

            {/* Tablet/Mobile Drawer Trigger (< lg) */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-100 lg:hidden dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              aria-label="Buka Menu"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Native-style Fixed Bottom Navigation Bar (< md) */}
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200/90 bg-white/95 backdrop-blur-md md:hidden dark:border-zinc-800 dark:bg-zinc-950/95"
      >
        <div className="grid grid-cols-5 px-1 pt-1.5">
          {MOBILE_BOTTOM_NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-bold transition ${
                  active
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400"
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                    active ? "bg-indigo-100 dark:bg-indigo-950/80" : ""
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span>{label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-bold transition ${
              drawerOpen || isSecondaryActive
                ? "text-indigo-600 dark:text-indigo-400"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            <span
              className={`flex h-7 w-11 items-center justify-center rounded-full ${
                isSecondaryActive ? "bg-indigo-100 dark:bg-indigo-950/80" : ""
              }`}
            >
              <Menu className="h-4 w-4" />
            </span>
            <span>Lainnya</span>
          </button>
        </div>
      </nav>

      {/* Slide-Over Navigation Drawer (Mobile & Tablet) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="flex h-full w-72 max-w-[85vw] flex-col justify-between bg-white p-5 shadow-2xl dark:bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5 overflow-y-auto">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-zinc-900 dark:text-white">
                  Menu NihongoMaster
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-900">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-zinc-400">Streak</p>
                  <p className="mt-0.5 flex items-center gap-1 text-sm font-black text-amber-600">
                    <Flame className="h-3.5 w-3.5 fill-current" /> {progress.streakDays} Hari
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-zinc-400">Total XP</p>
                  <p className="mt-0.5 flex items-center gap-1 text-sm font-black text-emerald-600">
                    <Sparkles className="h-3.5 w-3.5" /> {progress.xp} XP
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Pembelajaran
                </p>
                {PRIMARY_NAV.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      pathname === href
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                ))}
              </div>

              <div className="space-y-1">
                <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Tokutei Ginou &amp; Fitur Lanjutan
                </p>
                {SECONDARY_NAV.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      pathname === href
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/auth"
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              <UserCircle2 className="h-4 w-4" />
              {user ? `Akun: ${user.name}` : "Masuk / Daftar Cloud Sync"}
            </Link>
          </div>
        </div>
      )}

      {/* Quick Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-16 backdrop-blur-xs sm:pt-20"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kosakata, frasa harian, kanji, romaji, atau bunpou..."
                className="w-full bg-transparent text-sm outline-none dark:text-white"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-3">
              {!query.trim() ? (
                <p className="py-8 text-center text-xs text-zinc-500">
                  Ketik kata Jepang, romaji, atau arti Indonesia (misal: &quot;konbini&quot;, &quot;permisi&quot;, &quot;学&quot;, &quot;おかげで&quot;).
                </p>
              ) : (
                <div className="space-y-4">
                  {searchResults.vocabs.length > 0 && (
                    <div>
                      <p className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                        Kosakata &amp; Frasa Harian
                      </p>
                      {searchResults.vocabs.map((v) => (
                        <Link
                          key={v.id}
                          href={`/kosakata/${v.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          <div>
                            <span className="font-jp font-bold text-zinc-900 dark:text-white">
                              {v.word}
                            </span>{" "}
                            <span className="font-jp text-xs text-zinc-500">({v.reading})</span>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400">{v.meaning_id}</p>
                          </div>
                          <span className="rounded bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            {v.jlpt_level}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {searchResults.kanjis.length > 0 && (
                    <div>
                      <p className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                        Kanji
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {searchResults.kanjis.map((k) => (
                          <Link
                            key={k.id}
                            href={`/kanji/${encodeURIComponent(k.character)}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center gap-3 rounded-lg border border-zinc-100 p-2 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800"
                          >
                            <span className="font-jp text-2xl font-bold text-red-600 dark:text-red-400">
                              {k.character}
                            </span>
                            <div>
                              <p className="text-xs font-semibold">{k.meaning_id}</p>
                              <p className="text-[11px] text-zinc-500">{k.jlpt_level}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.grammars.length > 0 && (
                    <div>
                      <p className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                        Tata Bahasa (Bunpou)
                      </p>
                      {searchResults.grammars.map((g) => (
                        <Link
                          key={g.id}
                          href={`/bunpou/${g.jlpt_level.toLowerCase()}/${g.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          <div>
                            <p className="font-jp text-sm font-bold">{g.pattern}</p>
                            <p className="text-xs text-zinc-500">{g.meaning_id}</p>
                          </div>
                          <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            {g.jlpt_level}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {searchResults.vocabs.length === 0 &&
                    searchResults.kanjis.length === 0 &&
                    searchResults.grammars.length === 0 && (
                      <p className="py-8 text-center text-xs text-zinc-500">
                        Tidak ditemukan hasil untuk &quot;{query}&quot;.
                      </p>
                    )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
