"use client";

import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Play,
  Square,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/Providers";
import { speakDialogue, stopSpeech } from "@/lib/speech";
import type { QuestionItem } from "@/types/jlpt";

const SPEEDS = [0.75, 1.0, 1.25];

export function ChoukaiModule({ items }: { items: QuestionItem[] }) {
  const { showFurigana, updateProgress } = useApp();
  const [speed, setSpeed] = useState(1.0);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [showTranscript, setShowTranscript] = useState<Record<number, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const cancelRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cancelRef.current?.();
      stopSpeech();
    };
  }, []);

  const handlePlay = (q: QuestionItem) => {
    if (playingId === q.id) {
      cancelRef.current?.();
      setPlayingId(null);
      setActiveLineIdx(null);
      return;
    }
    cancelRef.current?.();
    if (!q.dialogue_json || q.dialogue_json.length === 0) return;
    setPlayingId(q.id);
    cancelRef.current = speakDialogue(q.dialogue_json, {
      rate: speed,
      onLineStart: (idx) => setActiveLineIdx(idx),
      onComplete: () => {
        setPlayingId(null);
        setActiveLineIdx(null);
      },
    });
  };

  const handleAnswer = (q: QuestionItem, optIdx: number) => {
    if (selectedAnswers[q.id] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
    const isCorrect = optIdx === q.correct_index;
    updateProgress((prev) => ({
      ...prev,
      xp: prev.xp + (isCorrect ? 25 : 5),
      dailyReviewed: prev.dailyReviewed + 1,
      choukaiScores: [...prev.choukaiScores.slice(-19), isCorrect ? 100 : 0],
    }));
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500">
        Belum ada soal Choukai untuk level ini.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/70 bg-indigo-50/70 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/30">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
            <Headphones className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-900 dark:text-white">
              Mode Latihan Mendengar (聴解 / Choukai)
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Dialog multi-pembicara dengan pembedaan pitch suara. Dengarkan dulu sebelum membuka transkrip!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-zinc-500">Kecepatan:</span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                speed === s
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-zinc-600 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {items.map((q, qIdx) => {
        const isPlaying = playingId === q.id;
        const transcriptVisible = !!showTranscript[q.id];
        const chosen = selectedAnswers[q.id];
        const answered = chosen !== undefined;

        return (
          <div
            key={q.id}
            className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                Choukai #{qIdx + 1} • {q.jlpt_level}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePlay(q)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white transition ${
                    isPlaying
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-indigo-600 hover:bg-indigo-700"
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" /> Hentikan Audio
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" /> Putar Dialog ({speed}x)
                    </>
                  )}
                </button>

                <button
                  onClick={() =>
                    setShowTranscript((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  {transcriptVisible ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Tutup Transkrip
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Lihat Transkrip
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="mt-4 text-base font-bold text-zinc-900 dark:text-white">
              {q.prompt_text}
            </p>

            {/* Hidden / Visible Transcript */}
            {transcriptVisible && q.dialogue_json && (
              <div className="mt-4 space-y-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                {q.dialogue_json.map((line, lIdx) => {
                  const isActive = isPlaying && activeLineIdx === lIdx;
                  return (
                    <div
                      key={lIdx}
                      className={`rounded-xl p-3 transition ${
                        isActive
                          ? "bg-indigo-100/80 ring-2 ring-indigo-500 dark:bg-indigo-950/70"
                          : "bg-white dark:bg-zinc-900"
                      }`}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                        {line.speaker}
                      </span>
                      <p className="mt-1 font-jp text-sm font-semibold text-zinc-900 dark:text-white">
                        {line.jp}
                      </p>
                      {showFurigana && (
                        <p className="font-jp text-xs text-zinc-500">{line.reading}</p>
                      )}
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                        {line.id}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Answer Options */}
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {q.options_json.map((opt, oIdx) => {
                const isSelected = chosen === oIdx;
                const isCorrect = oIdx === q.correct_index;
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
                    style = "border-zinc-200 opacity-60 dark:border-zinc-800";
                  }
                }
                return (
                  <button
                    key={oIdx}
                    disabled={answered}
                    onClick={() => handleAnswer(q, oIdx)}
                    className={`flex items-center justify-between rounded-xl border p-3.5 text-left text-sm font-semibold transition ${style}`}
                  >
                    <span>
                      <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-md bg-zinc-100 text-xs font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {oIdx + 1}
                      </span>
                      {opt}
                    </span>
                    {answered && isCorrect && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                    {answered && isSelected && !isCorrect && (
                      <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                    )}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-indigo-950 dark:border-indigo-900/50 dark:bg-indigo-950/30 dark:text-indigo-200">
                <strong>Pembahasan:</strong> {q.explanation_id}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
