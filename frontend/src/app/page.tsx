"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  BookA,
  BookOpenText,
  Brain,
  CalendarDays,
  CheckCircle2,
  Flame,
  GraduationCap,
  Headphones,
  HelpCircle,
  Mic,
  PenTool,
  Repeat2,
  Target,
  Trophy,
} from "lucide-react";
import { useMemo, useState } from "react";
import { ChoukaiModule } from "@/components/ChoukaiModule";
import { FsrsModule } from "@/components/FsrsModule";
import { GrammarModule } from "@/components/GrammarModule";
import { KanjiModule } from "@/components/KanjiModule";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import { QuizModule } from "@/components/QuizModule";
import { VocabModule } from "@/components/VocabModule";
import {
  getChoukaiList,
  getGrammars,
  getKanjis,
  getVocabularies,
  LOCAL_DATASET,
} from "@/lib/api";
import { JLPT_LEVELS, type JlptLevel } from "@/types/jlpt";

type StudyTab = "goi" | "kanji" | "bunpou" | "choukai" | "kuis" | "fsrs";

const LEVEL_META: Record<JlptLevel, { desc: string; badge: string }> = {
  N5: { desc: "Dasar • Pemula", badge: "from-emerald-500 to-teal-600" },
  N4: { desc: "Dasar Lanjut • Tokutei Ginou", badge: "from-sky-500 to-blue-600" },
  N3: { desc: "Menengah • Sehari-hari", badge: "from-indigo-500 to-violet-600" },
  N2: { desc: "Bisnis & Kuliah Jepang", badge: "from-amber-500 to-orange-600" },
  N1: { desc: "Mahir • Akademik & Profesional", badge: "from-rose-500 to-red-700" },
};

export default function HomePage() {
  const { progress } = useApp();
  const [level, setLevel] = useState<JlptLevel>("N5");
  const [tab, setTab] = useState<StudyTab>("goi");

  const { data: vocabs = [] } = useQuery({
    queryKey: ["vocabs", level],
    queryFn: () => getVocabularies(level),
  });
  const { data: kanjis = [] } = useQuery({
    queryKey: ["kanjis", level],
    queryFn: () => getKanjis(level),
  });
  const { data: grammars = [] } = useQuery({
    queryKey: ["grammars", level],
    queryFn: () => getGrammars(level),
  });
  const { data: choukais = [] } = useQuery({
    queryKey: ["choukai", level],
    queryFn: () => getChoukaiList(level),
  });

  const avgQuiz = useMemo(() => {
    const all = [...progress.quizScores, ...progress.choukaiScores];
    if (all.length === 0) return 0;
    return Math.round(all.reduce((a, b) => a + b, 0) / all.length);
  }, [progress.quizScores, progress.choukaiScores]);

  const levelProgress = useMemo(() => {
    const map: Record<JlptLevel, number> = { N5: 0, N4: 0, N3: 0, N2: 0, N1: 0 };
    for (const lvl of JLPT_LEVELS) {
      const vIds = LOCAL_DATASET.vocabularies
        .filter((v) => v.jlpt_level === lvl)
        .map((v) => `vocab-${v.id}`);
      const kIds = LOCAL_DATASET.kanjis
        .filter((k) => k.jlpt_level === lvl)
        .map((k) => `kanji-${k.id}`);
      const gIds = LOCAL_DATASET.grammars
        .filter((g) => g.jlpt_level === lvl)
        .map((g) => `grammar-${g.id}`);
      const total = vIds.length + kIds.length + gIds.length;
      const done = [...vIds, ...kIds, ...gIds].filter((id) =>
        progress.masteredIds.includes(id)
      ).length;
      map[lvl] = total > 0 ? Math.round((done / total) * 100) : 0;
    }
    return map;
  }, [progress.masteredIds]);

  const dailyPct = Math.min(100, Math.round((progress.dailyReviewed / progress.dailyGoal) * 100));

  const tabs: { id: StudyTab; label: string; sub: string; icon: typeof BookA }[] = [
    { id: "goi", label: "Kosakata", sub: `${vocabs.length}`, icon: BookA },
    { id: "kanji", label: "Kanji", sub: `${kanjis.length}`, icon: PenTool },
    { id: "bunpou", label: "Bunpou", sub: `${grammars.length}`, icon: BookOpenText },
    { id: "choukai", label: "Choukai", sub: `${choukais.length}`, icon: Headphones },
    { id: "kuis", label: "Kuis JLPT", sub: "Dinamis", icon: HelpCircle },
    { id: "fsrs", label: "FSRS Review", sub: "Cerdas", icon: Brain },
  ];

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-5 sm:space-y-7 sm:px-6 sm:pt-6">
        {/* Hero / Dashboard Stats Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg sm:p-8 dark:border-zinc-800">
          <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-red-600/20 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200">
                🇯🇵 Platform Persiapan JLPT N5–N1 &amp; Tokutei Ginou
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Kuasai Bahasa Jepang Lebih Terstruktur dengan{" "}
                <span className="text-red-400">FSRS &amp; Simulasi Ujian</span>
              </h1>
              <p className="mt-2 text-sm text-indigo-100/80">
                Pilih level JLPT, latih kosakata dengan Flashcard 3D, tulis Kanji di kanvas interaktif, dengarkan dialog Choukai, dan ukur kesiapanmu lewat Tryout skala 0–180.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link
                  href="/placement"
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-red-700"
                >
                  <GraduationCap className="h-4 w-4" /> Tes Level JLPT Gratis (5 Menit)
                </Link>
                <Link
                  href="/tryout"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <Trophy className="h-4 w-4" /> Simulasi Tryout (0–180)
                </Link>
                <Link
                  href="/katsuyou"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <Repeat2 className="h-4 w-4" /> Konjugasi (て/ない)
                </Link>
                <Link
                  href="/dokkai"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <BookOpenText className="h-4 w-4" /> Ruang Baca Dokkai
                </Link>
                <Link
                  href="/shadowing"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <Mic className="h-4 w-4" /> Shadowing Bicara
                </Link>
                <Link
                  href="/study-plan"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <CalendarDays className="h-4 w-4" /> Study Plan JLPT
                </Link>
              </div>
            </div>

            {/* 4 Quick Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
              <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-xs">
                <div className="flex items-center gap-1.5 text-xs text-indigo-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Dikuasai
                </div>
                <p className="mt-1 text-2xl font-black">{progress.masteredIds.length}</p>
                <p className="text-[11px] text-indigo-200/70">materi hafal</p>
              </div>

              <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-xs">
                <div className="flex items-center gap-1.5 text-xs text-indigo-200">
                  <Flame className="h-4 w-4 text-amber-400" /> Streak
                </div>
                <p className="mt-1 text-2xl font-black">{progress.streakDays} Hari</p>
                <p className="text-[11px] text-indigo-200/70">{progress.xp} total XP</p>
              </div>

              <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-xs">
                <div className="flex items-center gap-1.5 text-xs text-indigo-200">
                  <Trophy className="h-4 w-4 text-sky-400" /> Rata-rata Skor
                </div>
                <p className="mt-1 text-2xl font-black">{avgQuiz}%</p>
                <p className="text-[11px] text-indigo-200/70">Kuis &amp; Choukai</p>
              </div>

              <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-xs">
                <div className="flex items-center gap-1.5 text-xs text-indigo-200">
                  <Target className="h-4 w-4 text-rose-400" /> Target Harian
                </div>
                <p className="mt-1 text-2xl font-black">{dailyPct}%</p>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all"
                    style={{ width: `${dailyPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* JLPT Level Selector - 5-column compact on mobile (no orphan row!), rich cards on sm+ */}
        <section aria-label="Pilih Level JLPT">
          <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
            {JLPT_LEVELS.map((lvl) => {
              const active = level === lvl;
              const pct = levelProgress[lvl];
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`group relative overflow-hidden rounded-2xl border p-2.5 text-center transition sm:p-4 sm:text-left ${
                    active
                      ? "border-indigo-500 bg-white shadow-md ring-2 ring-indigo-500/20 dark:bg-zinc-900"
                      : "border-zinc-200 bg-white/70 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60"
                  }`}
                >
                  <div className="flex flex-col items-center justify-between gap-1 sm:flex-row">
                    <span
                      className={`inline-flex rounded-lg bg-gradient-to-r px-2 py-0.5 text-[11px] font-black text-white sm:px-2.5 sm:text-xs ${LEVEL_META[lvl].badge}`}
                    >
                      <span className="hidden sm:inline">JLPT&nbsp;</span>
                      {lvl}
                    </span>
                    <span className="text-[11px] font-bold text-zinc-500 sm:text-xs">{pct}%</span>
                  </div>
                  <p className="mt-2 hidden line-clamp-1 text-xs font-medium text-zinc-600 sm:block dark:text-zinc-400">
                    {LEVEL_META[lvl].desc}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 sm:mt-3 dark:bg-zinc-800">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all ${LEVEL_META[lvl].badge}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Study Mode Tabs */}
        <section className="space-y-5 sm:space-y-6">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {tabs.map(({ id, label, sub, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    {sub}
                  </span>
                </button>
              );
            })}
          </div>

          <div>
            {tab === "goi" && <VocabModule items={vocabs} />}
            {tab === "kanji" && <KanjiModule items={kanjis} />}
            {tab === "bunpou" && <GrammarModule items={grammars} />}
            {tab === "choukai" && <ChoukaiModule items={choukais} />}
            {tab === "kuis" && <QuizModule level={level} />}
            {tab === "fsrs" && <FsrsModule vocabs={vocabs} kanjis={kanjis} grammars={grammars} />}
          </div>
        </section>
      </main>
    </div>
  );
}
