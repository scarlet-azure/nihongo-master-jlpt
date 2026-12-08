"use client";

import { CheckCircle2, RefreshCw, Sparkles, Trophy, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useApp } from "@/components/Providers";
import { getDynamicQuiz } from "@/lib/api";
import type { DynamicQuizItem, JlptLevel } from "@/types/jlpt";

export function QuizModule({ level }: { level: JlptLevel }) {
  const { updateProgress } = useApp();
  const [quizSize, setQuizSize] = useState(12);
  const [questions, setQuestions] = useState<DynamicQuizItem[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadQuiz = async (count = quizSize) => {
    setLoading(true);
    const data = await getDynamicQuiz(level, count);
    setQuestions(data);
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getDynamicQuiz(level, quizSize).then((data) => {
      if (cancelled) return;
      setQuestions(data);
      setIndex(0);
      setSelected(null);
      setScore(0);
      setFinished(false);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [level, quizSize]);

  if (loading) {
    return (
      <div className="rounded-3xl border border-zinc-200 bg-white p-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
        Menyiapkan soal dinamis JLPT {level}...
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500">
        Belum ada soal tersedia untuk level {level}.
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="mt-4 text-2xl font-extrabold text-zinc-900 dark:text-white">
          Kuis JLPT {level} Selesai!
        </h3>
        <p className="mt-2 text-sm text-zinc-500">
          Kamu menjawab benar <strong>{score}</strong> dari{" "}
          <strong>{questions.length}</strong> soal.
        </p>

        <div className="my-6 inline-flex items-baseline gap-1 rounded-2xl bg-indigo-50 px-8 py-4 dark:bg-indigo-950/50">
          <span className="text-5xl font-black text-indigo-600 dark:text-indigo-400">
            {pct}
          </span>
          <span className="text-lg font-bold text-indigo-400">%</span>
        </div>

        <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
          {pct >= 80
            ? "素晴らしい (Subarashii)! Penguasaan level ini sudah sangat solid."
            : pct >= 60
              ? "Bagus! Ulangi materi yang masih ragu lewat mode FSRS Review."
              : "Tetap semangat! Coba pelajari Flashcard Kosakata & Bunpou dulu."}
        </p>

        <button
          onClick={() => loadQuiz(quizSize)}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <RefreshCw className="h-4 w-4" /> Buat Set Soal Baru
        </button>
      </div>
    );
  }

  const current = questions[index];
  const answered = selected !== null;

  const handleSelect = (optIdx: number) => {
    if (answered) return;
    setSelected(optIdx);
    const isCorrect = optIdx === current.correct_index;
    if (isCorrect) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const finalPct = Math.round((score / questions.length) * 100);
      updateProgress((prev) => ({
        ...prev,
        xp: prev.xp + score * 15,
        dailyReviewed: prev.dailyReviewed + questions.length,
        quizScores: [...prev.quizScores.slice(-19), finalPct],
      }));
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-zinc-500">
        <div className="flex items-center gap-2">
          <span>
            Soal {index + 1} / {questions.length}
          </span>
          <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800">
            {[8, 12, 16].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setQuizSize(n)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                  quizSize === n
                    ? "bg-white text-indigo-600 shadow-2xs dark:bg-zinc-900 dark:text-indigo-400"
                    : "text-zinc-500"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" /> {current.category.toUpperCase()} • {level}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <p className="whitespace-pre-line font-jp text-lg font-bold leading-relaxed text-zinc-900 dark:text-white">
          {current.prompt_text}
        </p>
        {current.sub_text && (
          <p className="mt-2 font-jp text-xs text-zinc-500">{current.sub_text}</p>
        )}

        <div className="mt-6 space-y-2.5">
          {current.options.map((opt, idx) => {
            const isCorrect = idx === current.correct_index;
            const isSelected = selected === idx;
            let style =
              "border-zinc-200 bg-white hover:border-indigo-400 dark:border-zinc-700 dark:bg-zinc-900";
            if (answered) {
              if (isCorrect) {
                style =
                  "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200";
              } else if (isSelected) {
                style =
                  "border-red-500 bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200";
              } else {
                style = "border-zinc-200 opacity-50 dark:border-zinc-800";
              }
            }
            return (
              <button
                key={idx}
                disabled={answered}
                onClick={() => handleSelect(idx)}
                className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left font-jp text-sm font-semibold transition ${style}`}
              >
                <span>{opt}</span>
                {answered && isCorrect && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                )}
                {answered && isSelected && !isCorrect && (
                  <XCircle className="h-5 w-5 shrink-0 text-red-600" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-indigo-950 dark:border-indigo-900/50 dark:bg-indigo-950/30 dark:text-indigo-200">
              <strong>Penjelasan:</strong> {current.explanation_id}
            </div>
            <button
              onClick={handleNext}
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"
            >
              {index + 1 >= questions.length ? "Lihat Hasil Kuis" : "Soal Berikutnya →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
