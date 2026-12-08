"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bot,
  Briefcase,
  Cloud,
  Crown,
  Flame,
  GraduationCap,
  Languages,
  Moon,
  Search,
  Sparkles,
  Sun,
  Trophy,
  UserCircle2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/components/Providers";
import { LOCAL_DATASET } from "@/lib/api";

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
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
        .slice(0, 5),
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

  const navLinks = [
    { href: "/", label: "Belajar", icon: BookOpen },
    { href: "/kana", label: "Kana", icon: Languages },
    { href: "/tokutei", label: "Tokutei", icon: Briefcase },
    { href: "/tryout", label: "Tryout", icon: Trophy },
    { href: "/ai-sensei", label: "AI Sensei", icon: Bot },
    { href: "/sensei", label: "LPK", icon: Users },
    { href: "/placement", label: "Tes Level", icon: GraduationCap },
    { href: "/pricing", label: "Pro", icon: Crown },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-indigo-700 font-jp text-lg font-bold text-white shadow-sm">
                日
              </div>
              <div className="leading-tight">
                <span className="block text-base font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  Nihongo<span className="text-red-600 dark:text-red-400">Master</span>
                </span>
                <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  JLPT N5 – N1 Indonesia
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {navLinks.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                      active
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition hover:border-indigo-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
              title="Pencarian Cepat (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cari materi...</span>
              <kbd className="hidden rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 sm:inline dark:bg-zinc-800 dark:text-zinc-300">
                Ctrl K
              </kbd>
            </button>

            <button
              onClick={() => setShowFurigana(!showFurigana)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                showFurigana
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                  : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
              }`}
              title="Tampilkan / Sembunyikan Kana"
            >
              かな
            </button>

            <button
              onClick={() => setShowRomaji(!showRomaji)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                showRomaji
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                  : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
              }`}
              title="Tampilkan / Sembunyikan Romaji"
            >
              ABC
            </button>

            <div className="hidden items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-700 sm:flex dark:bg-amber-950/50 dark:text-amber-300">
              <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              {progress.streakDays}h
            </div>

            <div className="hidden items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 lg:flex dark:bg-emerald-950/50 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              {progress.xp} XP
            </div>

            <Link
              href="/auth"
              className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-700 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              title="Akun & Sinkronisasi Cloud"
            >
              {user ? (
                <>
                  <Cloud
                    className={`h-3.5 w-3.5 ${
                      syncStatus === "synced" ? "text-emerald-500" : "text-indigo-500"
                    }`}
                  />
                  <span className="hidden max-w-[80px] truncate sm:inline">
                    {user.name.split(" ")[0]}
                  </span>
                </>
              ) : (
                <>
                  <UserCircle2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Masuk</span>
                </>
              )}
            </Link>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="flex items-center justify-around border-t border-zinc-100 px-2 py-1.5 md:hidden dark:border-zinc-800">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                    : "text-zinc-600 dark:text-zinc-400"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </Link>
            );
          })}
        </div>
      </header>

      {/* Quick Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-xs"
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
                placeholder="Cari kosakata, kanji, romaji, atau pola tata bahasa..."
                className="w-full bg-transparent text-sm outline-none dark:text-white"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-3">
              {!query.trim() ? (
                <p className="py-8 text-center text-xs text-zinc-500">
                  Ketik kata Jepang, romaji, atau arti bahasa Indonesia (misal: &quot;makan&quot;, &quot;taberu&quot;, &quot;学&quot;, &quot;おかげで&quot;).
                </p>
              ) : (
                <div className="space-y-4">
                  {searchResults.vocabs.length > 0 && (
                    <div>
                      <p className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                        Kosakata (Goi)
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
