"use client";

import { Brain, CheckCircle2, RotateCw, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useApp } from "@/components/Providers";
import { speakJapanese } from "@/lib/speech";
import { scheduleLocalFsrs } from "@/lib/storage";
import type { VocabItem } from "@/types/jlpt";

const RATINGS: { rating: 1 | 2 | 3 | 4; label: string; hint: string; color: string }[] = [
  { rating: 1, label: "Lagi", hint: "~10 mnt", color: "bg-red-600 hover:bg-red-700" },
  { rating: 2, label: "Sulit", hint: "~12 jam", color: "bg-amber-600 hover:bg-amber-700" },
  { rating: 3, label: "Baik", hint: "~2-3 hr", color: "bg-indigo-600 hover:bg-indigo-700" },
  { rating: 4, label: "Mudah", hint: "~6+ hr", color: "bg-emerald-600 hover:bg-emerald-700" },
];

export function FsrsModule({ vocabs }: { vocabs: VocabItem[] }) {
  const { showFurigana, showRomaji, progress, updateProgress } = useApp();
  const [revealed, setRevealed] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const dueQueue = useMemo(() => {
    const now = Date.now();
    return vocabs.filter((v) => {
      const card = progress.srsCards[`vocab-${v.id}`];
      if (!card) return true; // new card ready to learn
      return new Date(card.next_review_at).getTime() <= now;
    });
  }, [vocabs, progress.srsCards]);

  const current = dueQueue[0];
  const currentCardState = current ? progress.srsCards[`vocab-${current.id}`] : undefined;

  const handleRate = (rating: 1 | 2 | 3 | 4) => {
    if (!current) return;
    const { card, intervalLabel } = scheduleLocalFsrs(
      currentCardState,
      "vocab",
      current.id,
      rating
    );
    updateProgress((prev) => ({
      ...prev,
      xp: prev.xp + (rating >= 3 ? 15 : 5),
      dailyReviewed: prev.dailyReviewed + 1,
      srsCards: { ...prev.srsCards, [card.key]: card },
    }));
    setLastFeedback(`Kartu 「${current.word}」 dijadwalkan ulang dalam ${intervalLabel}.`);
    setRevealed(false);
  };

  if (!current) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-emerald-50/60 p-10 text-center dark:border-emerald-900/50 dark:bg-emerald-950/20">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="mt-4 text-xl font-extrabold text-zinc-900 dark:text-white">
          Semua Review FSRS Level Ini Selesai!
        </h3>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Algoritma FSRS akan memunculkan kembali kartu tepat sebelum kamu lupa. Coba pindah level lain atau kerjakan Tryout!
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center justify-between rounded-2xl border border-indigo-200/70 bg-indigo-50/70 px-4 py-3 dark:border-indigo-900/50 dark:bg-indigo-950/30">
        <div className="flex items-center gap-2.5">
          <Brain className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <div>
            <p className="text-xs font-bold text-zinc-900 dark:text-white">
              FSRS Spaced Repetition
            </p>
            <p className="text-[11px] text-zinc-500">
              Antrean siap review: <strong>{dueQueue.length} kartu</strong>
            </p>
          </div>
        </div>
        {currentCardState && (
          <div className="text-right text-[11px] text-zinc-500">
            <p>Stabilitas: {currentCardState.stability}d</p>
            <p>Kesulitan: {currentCardState.difficulty}/10</p>
          </div>
        )}
      </div>

      {lastFeedback && (
        <p className="text-center text-xs font-medium text-emerald-700 dark:text-emerald-400">
          ✓ {lastFeedback}
        </p>
      )}

      <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {currentCardState ? `Status: ${currentCardState.state}` : "Kartu Baru"} •{" "}
          {current.part_of_speech}
        </span>

        <p className="mt-6 font-jp text-5xl font-bold text-zinc-900 dark:text-white">
          {current.word}
        </p>

        <button
          onClick={() => speakJapanese(current.word)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
        >
          <Volume2 className="h-3.5 w-3.5" /> Putar Pengucapan
        </button>

        {!revealed ? (
          <div className="mt-8">
            <button
              onClick={() => setRevealed(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 py-3.5 text-sm font-bold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900"
            >
              <RotateCw className="h-4 w-4" /> Tampilkan Jawaban
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-5 border-t border-zinc-100 pt-6 dark:border-zinc-800">
            <div>
              {showFurigana && (
                <p className="font-jp text-lg font-bold text-indigo-600 dark:text-indigo-400">
                  {current.reading}
                </p>
              )}
              {showRomaji && <p className="text-xs text-zinc-500">{current.romaji}</p>}
              <p className="mt-2 text-2xl font-extrabold text-zinc-900 dark:text-white">
                {current.meaning_id}
              </p>
            </div>

            <div className="rounded-2xl bg-zinc-50 p-4 text-left text-xs dark:bg-zinc-800/70">
              <p className="font-jp font-semibold text-zinc-800 dark:text-zinc-200">
                {current.example_sentence_jp}
              </p>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                {current.example_sentence_id}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-zinc-500">
                Seberapa mudah kamu mengingat kartu ini?
              </p>
              <div className="grid grid-cols-4 gap-2">
                {RATINGS.map((r) => (
                  <button
                    key={r.rating}
                    onClick={() => handleRate(r.rating)}
                    className={`flex flex-col items-center rounded-xl py-2.5 text-white transition ${r.color}`}
                  >
                    <span className="text-xs font-bold">{r.label}</span>
                    <span className="text-[10px] opacity-85">{r.hint}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
