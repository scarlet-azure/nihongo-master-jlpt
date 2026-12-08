"use client";

import {
  Award,
  CheckCircle2,
  Clock,
  Headphones,
  Play,
  RotateCcw,
  ShieldCheck,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import { TryoutCertificate, type CertificateScoreData } from "@/components/TryoutCertificate";
import { buildLocalTryout, calculateJlptScaledScore } from "@/lib/api";
import { speakDialogue, stopSpeech } from "@/lib/speech";
import { JLPT_LEVELS, type DynamicQuizItem, type JlptLevel } from "@/types/jlpt";

export default function TryoutPage() {
  const { progress, updateProgress } = useApp();
  const [level, setLevel] = useState<JlptLevel>("N5");
  const [packSize, setPackSize] = useState<"mini" | "standard" | "full">("standard");
  const [status, setStatus] = useState<"idle" | "running" | "finished">("idle");
  const [questions, setQuestions] = useState<DynamicQuizItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [totalSeconds, setTotalSeconds] = useState(900);
  const [result, setResult] = useState<ReturnType<typeof calculateJlptScaledScore> | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [historyCert, setHistoryCert] = useState<CertificateScoreData | null>(null);
  const cancelAudioRef = useRef<(() => void) | null>(null);
  const submitRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (status !== "running") return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          submitRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  useEffect(() => {
    return () => {
      cancelAudioRef.current?.();
      stopSpeech();
    };
  }, []);

  const startTryout = (lvl: JlptLevel) => {
    const qs = buildLocalTryout(lvl, packSize);
    const limit = packSize === "mini" ? 900 : packSize === "standard" ? 1500 : 2400;
    setLevel(lvl);
    setQuestions(qs);
    setAnswers({});
    setSecondsLeft(limit);
    setTotalSeconds(limit);
    setResult(null);
    setStatus("running");
  };

  const handleSubmit = () => {
    setConfirmOpen(false);
    cancelAudioRef.current?.();
    stopSpeech();
    const evaluated = questions.map((q) => ({
      category: q.category,
      is_correct: answers[q.id] === q.correct_index,
    }));
    const score = calculateJlptScaledScore(level, evaluated);
    const duration = Math.max(1, totalSeconds - secondsLeft);
    setResult(score);
    setStatus("finished");

    updateProgress((prev) => ({
      ...prev,
      xp: prev.xp + (score.passed ? 80 : 30),
      tryoutHistory: [
        {
          id: `tryout-${Date.now()}`,
          jlpt_level: level,
          score_goi: score.score_goi,
          score_bunpou: score.score_bunpou,
          score_dokkai: score.score_dokkai,
          score_choukai: score.score_choukai,
          total_scaled_score: score.total_scaled_score,
          passed: score.passed,
          duration_seconds: duration,
          created_at: new Date().toISOString(),
        },
        ...prev.tryoutHistory.slice(0, 9),
      ],
    }));
  };

  submitRef.current = handleSubmit;

  const requestSubmit = () => {
    const unanswered = questions.length - Object.keys(answers).length;
    if (unanswered > 0) {
      setConfirmOpen(true);
    } else {
      handleSubmit();
    }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        {status === "idle" && (
          <>
            <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-indigo-600 p-3 text-white">
                  <Trophy className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                    Simulasi Tryout JLPT (Skala Skor 0–180)
                  </h1>
                  <p className="text-sm text-zinc-500">
                    Uji kesiapan menghadapi ujian JLPT resmi dengan timer &amp; pemecahan skor Goi, Bunpou, Dokkai, dan Choukai.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {JLPT_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setLevel(lvl)}
                    className={`rounded-2xl border p-4 text-center transition ${
                      level === lvl
                        ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20 dark:bg-indigo-950/50"
                        : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800"
                    }`}
                  >
                    <p className="text-lg font-black text-zinc-900 dark:text-white">JLPT {lvl}</p>
                    <p className="mt-1 text-[11px] text-zinc-500">
                      Lulus ≥ {lvl === "N5" ? 80 : lvl === "N4" ? 90 : lvl === "N3" ? 95 : lvl === "N2" ? 90 : 100}/180
                    </p>
                  </button>
                ))}
              </div>

              <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                {[
                  { id: "mini" as const, title: "Mini Tryout", desc: "±12 soal • 15 menit (cepat)" },
                  { id: "standard" as const, title: "Tryout Standar", desc: "±17 soal • 25 menit (rekomendasi)" },
                  { id: "full" as const, title: "Full Endurance Drill", desc: "±24+ soal • 40 menit (intensif)" },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPackSize(p.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      packSize === p.id
                        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50"
                        : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800"
                    }`}
                  >
                    <p className="text-xs font-extrabold text-zinc-900 dark:text-white">{p.title}</p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">{p.desc}</p>
                  </button>
                ))}
              </div>

              <button
                onClick={() => startTryout(level)}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
              >
                <Play className="h-4 w-4 fill-current" /> Mulai Simulasi Tryout JLPT {level}
              </button>
            </div>

            {progress.tryoutHistory.length > 0 && (
              <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                  Riwayat Simulasi Tryout
                </h2>
                <div className="mt-4 space-y-2.5">
                  {progress.tryoutHistory.map((h) => (
                    <div
                      key={h.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-100 bg-zinc-50 px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-800/60"
                    >
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-indigo-600 px-2.5 py-1 font-bold text-white">
                          {h.jlpt_level}
                        </span>
                        <span className="font-bold text-zinc-900 dark:text-white">
                          Skor {h.total_scaled_score} / 180
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            h.passed
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                          }`}
                        >
                          {h.passed ? "LULUS (合格)" : "BELUM LULUS"}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-zinc-500">
                          Goi {h.score_goi} • Bunpou {h.score_bunpou} • Dokkai {h.score_dokkai} • Choukai {h.score_choukai}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setHistoryCert({
                              jlpt_level: h.jlpt_level,
                              score_goi: h.score_goi,
                              score_bunpou: h.score_bunpou,
                              score_dokkai: h.score_dokkai,
                              score_choukai: h.score_choukai,
                              total_scaled_score: h.total_scaled_score,
                              passing_threshold:
                                h.jlpt_level === "N5"
                                  ? 80
                                  : h.jlpt_level === "N4" || h.jlpt_level === "N2"
                                    ? 90
                                    : h.jlpt_level === "N3"
                                      ? 95
                                      : 100,
                              passed: h.passed,
                              dateLabel: new Date(h.created_at).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              }),
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-300"
                        >
                          <Award className="h-3.5 w-3.5" /> Sertifikat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {historyCert && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
                onClick={() => setHistoryCert(null)}
              >
                <div
                  className="max-h-[92vh] w-full max-w-3xl overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setHistoryCert(null)}
                      className="rounded-xl bg-white/90 p-2 text-zinc-700 hover:bg-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <TryoutCertificate data={historyCert} />
                </div>
              </div>
            )}
          </>
        )}

        {status === "running" && (
          <div className="space-y-5">
            <div className="sticky top-14 z-30 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md sm:top-16 sm:px-5 sm:py-3.5 dark:border-indigo-900 dark:bg-zinc-900/95">
              <div>
                <p className="text-sm font-extrabold text-zinc-900 dark:text-white">
                  Tryout JLPT {level}
                </p>
                <p className="text-xs text-zinc-500">
                  Terjawab {Object.keys(answers).length} / {questions.length} soal
                </p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-black text-red-600 sm:text-sm dark:bg-red-950/60 dark:text-red-400">
                  <Clock className="h-4 w-4" />
                  {formatTime(secondsLeft)}
                </div>
                <button
                  onClick={requestSubmit}
                  className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 sm:px-4"
                >
                  Kumpulkan
                </button>
              </div>
            </div>

            {confirmOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                <div className="w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                    Masih Ada Soal Belum Dijawab
                  </h3>
                  <p className="mt-2 text-xs text-zinc-500">
                    Masih ada <strong>{questions.length - Object.keys(answers).length} soal</strong> yang belum kamu jawab. Yakin ingin mengumpulkan sekarang?
                  </p>
                  <div className="mt-5 flex gap-2.5">
                    <button
                      onClick={() => setConfirmOpen(false)}
                      className="flex-1 rounded-xl border border-zinc-200 py-2.5 text-xs font-bold hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                    >
                      Lanjut Mengerjakan
                    </button>
                    <button
                      onClick={handleSubmit}
                      className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      Ya, Kumpulkan
                    </button>
                  </div>
                </div>
              </div>
            )}

            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold uppercase text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    Soal {idx + 1} • {q.category}
                  </span>
                  {q.dialogue_json && (
                    <button
                      onClick={() => {
                        cancelAudioRef.current?.();
                        cancelAudioRef.current = speakDialogue(q.dialogue_json!, { rate: 1.0 });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      <Headphones className="h-3.5 w-3.5" /> Putar Audio Choukai
                    </button>
                  )}
                </div>

                <p className="mt-4 whitespace-pre-line font-jp text-base font-bold text-zinc-900 dark:text-white">
                  {q.prompt_text}
                </p>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => {
                    const selected = answers[q.id] === oIdx;
                    return (
                      <button
                        key={oIdx}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`rounded-xl border p-3.5 text-left font-jp text-sm font-semibold transition ${
                          selected
                            ? "border-indigo-600 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200"
                            : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-700"
                        }`}
                      >
                        {oIdx + 1}. {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {status === "finished" && result && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div
                className={`mx-auto inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-black ${
                  result.passed
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                    : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                {result.passed ? "LULUS SIMULASI (合格)" : "BELUM MENCAPAI BATAS LULUS"}
              </div>

              <h2 className="mt-4 text-3xl font-black text-zinc-900 dark:text-white">
                Skor Estimasi JLPT {level}: {result.total_scaled_score} / 180
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Batas kelulusan standar JLPT {level}: {result.passing_threshold} / 180
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Goi (Kosakata)", val: result.score_goi, max: 40 },
                  { label: "Bunpou", val: result.score_bunpou, max: 40 },
                  { label: "Dokkai", val: result.score_dokkai, max: 40 },
                  { label: "Choukai", val: result.score_choukai, max: 60 },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-800/70"
                  >
                    <p className="text-xs font-semibold text-zinc-500">{s.label}</p>
                    <p className="mt-1 text-2xl font-black text-indigo-600 dark:text-indigo-400">
                      {s.val}
                      <span className="text-xs font-medium text-zinc-400">/{s.max}</span>
                    </p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setStatus("idle")}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700"
              >
                <RotateCcw className="h-4 w-4" /> Coba Tryout Lagi
              </button>
            </div>

            {/* Shareable PNG Certificate */}
            <TryoutCertificate
              data={{
                jlpt_level: level,
                score_goi: result.score_goi,
                score_bunpou: result.score_bunpou,
                score_dokkai: result.score_dokkai,
                score_choukai: result.score_choukai,
                total_scaled_score: result.total_scaled_score,
                passing_threshold: result.passing_threshold,
                passed: result.passed,
              }}
            />

            {/* Pembahasan */}
            <div className="space-y-3">
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                Pembahasan Soal
              </h3>
              {questions.map((q, idx) => {
                const chosen = answers[q.id];
                const ok = chosen === q.correct_index;
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-zinc-200 bg-white p-5 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-jp font-bold">
                        {idx + 1}. {q.prompt_text}
                      </p>
                      {ok ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-red-600" />
                      )}
                    </div>
                    <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                      Jawaban Benar: <strong>{q.options[q.correct_index]}</strong>
                    </p>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                      {q.explanation_id}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
