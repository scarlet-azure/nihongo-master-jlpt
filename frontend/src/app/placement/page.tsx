"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, GraduationCap, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { buildLocalPlacementTest } from "@/lib/api";
import type { DynamicQuizItem, JlptLevel } from "@/types/jlpt";

export default function PlacementTestPage() {
  const [questions, setQuestions] = useState<DynamicQuizItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [correctByLevel, setCorrectByLevel] = useState<Record<JlptLevel, number>>({
    N5: 0,
    N4: 0,
    N3: 0,
    N2: 0,
    N1: 0,
  });
  const [finished, setFinished] = useState(false);

  const initTest = () => {
    setQuestions(buildLocalPlacementTest());
    setIdx(0);
    setCorrectByLevel({ N5: 0, N4: 0, N3: 0, N2: 0, N1: 0 });
    setFinished(false);
  };

  useEffect(() => {
    initTest();
  }, []);

  const handleSelect = (optIdx: number) => {
    const q = questions[idx];
    if (optIdx === q.correct_index) {
      setCorrectByLevel((prev) => ({
        ...prev,
        [q.jlpt_level]: prev[q.jlpt_level] + 1,
      }));
    }
    if (idx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
    }
  };

  const estimatedLevel = (): { level: JlptLevel; advice: string } => {
    const total = Object.values(correctByLevel).reduce((a, b) => a + b, 0);
    if (total >= 9) return { level: "N1", advice: "Luar biasa! Kamu siap mengasah bacaan akademik & nuansa formal JLPT N1." };
    if (total >= 7) return { level: "N2", advice: "Mantap! Fokus pada tata bahasa bisnis, Dokkai panjang, dan efisiensi Choukai N2." };
    if (total >= 5) return { level: "N3", advice: "Solid di level menengah! Perkuat Kanji N3 dan pola penghubung kalimat." };
    if (total >= 3) return { level: "N4", advice: "Fondasi N5 sudah baik. Lanjutkan ke JLPT N4 untuk persiapan Tokutei Ginou / LPK." };
    return { level: "N5", advice: "Mulai dari fondasi JLPT N5: kuasai kosakata dasar, Kanji harian, dan partikel inti." };
  };

  const current = questions[idx];

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
        {!finished && current ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-red-600 p-2 text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    Tes Level JLPT Gratis (5 Menit)
                  </h1>
                  <p className="text-xs text-zinc-500">
                    Tanpa login • Mengukur kemampuan dari N5 hingga N1
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {idx + 1} / {questions.length}
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-red-600 transition-all duration-300"
                style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
              />
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <span className="rounded-md bg-zinc-100 px-2.5 py-1 text-[11px] font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                Tingkat Uji: JLPT {current.jlpt_level}
              </span>
              <p className="mt-4 whitespace-pre-line font-jp text-lg font-bold text-zinc-900 dark:text-white">
                {current.prompt_text}
              </p>

              <div className="mt-6 space-y-2.5">
                {current.options.map((opt, oIdx) => (
                  <button
                    key={oIdx}
                    onClick={() => handleSelect(oIdx)}
                    className="w-full rounded-2xl border border-zinc-200 bg-white p-4 text-left font-jp text-sm font-semibold transition hover:border-indigo-500 hover:bg-indigo-50/50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-indigo-950/30"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : finished ? (
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-zinc-400">
              Hasil Diagnosa Level Kamu
            </p>
            <h1 className="mt-1 text-4xl font-black text-indigo-600 dark:text-indigo-400">
              Rekomendasi: JLPT {estimatedLevel().level}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm text-zinc-600 dark:text-zinc-300">
              {estimatedLevel().advice}
            </p>

            <div className="mt-6 grid grid-cols-5 gap-2">
              {(["N5", "N4", "N3", "N2", "N1"] as JlptLevel[]).map((lvl) => (
                <div
                  key={lvl}
                  className="rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/70"
                >
                  <p className="text-xs font-bold text-zinc-500">{lvl}</p>
                  <p className="mt-1 text-lg font-black text-zinc-900 dark:text-white">
                    {correctByLevel[lvl]}/2
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700"
              >
                Mulai Belajar Sekarang <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                onClick={initTest}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 px-5 py-3 text-sm font-semibold hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                <RefreshCw className="h-4 w-4" /> Ulangi Tes
              </button>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
