"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import {
  SHADOWING_DRILLS,
  SHADOWING_TRACKS,
  evaluatePronunciation,
  type PronunciationScore,
  type ShadowingDrill,
} from "@/lib/pronunciation";
import { speakJapanese, stopSpeech } from "@/lib/speech";

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((ev: {
    results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
  }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecConstructor = new () => BrowserSpeechRecognition;

const SPEEDS = [
  { val: 0.75, label: "0.75x (Pelan)" },
  { val: 0.95, label: "1.0x (Normal)" },
  { val: 1.15, label: "1.15x (Native)" },
];

export default function ShadowingPage() {
  const { showFurigana, showRomaji, updateProgress } = useApp();
  const [track, setTrack] = useState<ShadowingDrill["track"]>("harian");
  const [idx, setIdx] = useState(0);
  const [speed, setSpeed] = useState(0.95);

  const [sttSupported, setSttSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [evaluation, setEvaluation] = useState<PronunciationScore | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [passedIds, setPassedIds] = useState<string[]>([]);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const drills = useMemo(
    () => SHADOWING_DRILLS.filter((d) => d.track === track),
    [track]
  );
  const current = drills[idx] || drills[0];

  useEffect(() => {
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecConstructor;
      webkitSpeechRecognition?: SpeechRecConstructor;
    };
    if (!w.SpeechRecognition && !w.webkitSpeechRecognition) {
      setSttSupported(false);
    }
    return () => {
      recognitionRef.current?.abort();
      stopSpeech();
    };
  }, []);

  const resetAttempt = () => {
    recognitionRef.current?.abort();
    setListening(false);
    setTranscript("");
    setEvaluation(null);
    setMicError(null);
  };

  const handleTrackChange = (nextTrack: ShadowingDrill["track"]) => {
    resetAttempt();
    stopSpeech();
    setTrack(nextTrack);
    setIdx(0);
  };

  const handleNavigate = (delta: number) => {
    resetAttempt();
    stopSpeech();
    setIdx((prev) => (prev + delta + drills.length) % drills.length);
  };

  const handleStartListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecConstructor;
      webkitSpeechRecognition?: SpeechRecConstructor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setSttSupported(false);
      return;
    }

    stopSpeech();
    setMicError(null);
    setTranscript("");
    setEvaluation(null);

    const rec = new Ctor();
    rec.lang = "ja-JP";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = false;

    let latestText = "";

    rec.onresult = (event) => {
      let combined = "";
      for (let i = 0; i < event.results.length; i++) {
        combined += event.results[i][0].transcript;
      }
      latestText = combined;
      setTranscript(combined);
    };

    rec.onerror = (event) => {
      setListening(false);
      if (event.error === "not-allowed") {
        setMicError(
          "Izin mikrofon ditolak. Aktifkan izin mikrofon di ikon gembok browser lalu coba lagi."
        );
      } else if (event.error === "no-speech") {
        setMicError("Suara tidak terdeteksi. Coba bicara lebih dekat dengan mikrofon.");
      } else {
        setMicError(`Gagal mengenali suara (${event.error}). Coba tekan mikrofon lagi.`);
      }
    };

    rec.onend = () => {
      setListening(false);
      if (latestText.trim()) {
        const res = evaluatePronunciation(latestText, current.jp, current.reading);
        setEvaluation(res);
        if (res.score >= 72) {
          setPassedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
          updateProgress((prev) => ({
            ...prev,
            xp: prev.xp + 15,
            dailyReviewed: prev.dailyReviewed + 1,
          }));
        }
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setMicError("Mikrofon sedang sibuk. Coba muat ulang halaman.");
      setListening(false);
    }
  };

  const handleSelfPractice = () => {
    setPassedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
    updateProgress((prev) => ({
      ...prev,
      xp: prev.xp + 10,
      dailyReviewed: prev.dailyReviewed + 1,
    }));
    handleNavigate(1);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              <Mic className="h-3.5 w-3.5" /> Shadowing &amp; Pronunciation Coach (ja-JP)
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-zinc-900 sm:text-3xl dark:text-white">
              Latihan Bicara &amp; Pelafalan Jepang
            </h1>
            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
              Dengarkan contoh audio native, tekan mikrofon, dan tirukan langsung — dapatkan skor akurasi pelafalan instan!
            </p>
          </div>

          <span className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
            ✓ {passedIds.length}/{SHADOWING_DRILLS.length} Kalimat Dikuasai
          </span>
        </div>

        {/* Track Selector */}
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {SHADOWING_TRACKS.map((t) => {
            const active = track === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTrackChange(t.id)}
                className={`rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:bg-indigo-950/50"
                    : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
                }`}
              >
                <p className="text-xs font-extrabold text-zinc-900 dark:text-white">{t.label}</p>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-zinc-500">{t.desc}</p>
              </button>
            );
          })}
        </div>

        {!sttSupported && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-bold">Browser ini belum mendukung Speech Recognition otomatis.</p>
              <p className="mt-0.5">
                Gunakan <strong>Google Chrome, Microsoft Edge, atau Safari</strong> (Android/iOS/Desktop) untuk penilaian mikrofon otomatis. Kamu tetap bisa memutar audio dan berlatih mandiri di bawah.
              </p>
            </div>
          </div>
        )}

        {/* Main Shadowing Studio Card */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">
                JLPT {current.jlpt_level}
              </span>
              <span className="text-xs font-bold text-zinc-400">
                Kalimat {idx + 1} / {drills.length}
              </span>
              {passedIds.includes(current.id) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Lulus
                </span>
              )}
            </div>

            <div className="inline-flex rounded-xl bg-zinc-100 p-0.5 dark:bg-zinc-800">
              {SPEEDS.map((s) => (
                <button
                  key={s.val}
                  type="button"
                  onClick={() => setSpeed(s.val)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    speed === s.val
                      ? "bg-white text-indigo-600 shadow-2xs dark:bg-zinc-900 dark:text-indigo-400"
                      : "text-zinc-500"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Target Sentence */}
          <div className="mt-6 text-center">
            <p className="font-jp text-2xl font-bold leading-relaxed text-zinc-900 sm:text-4xl dark:text-white">
              {current.jp}
            </p>
            {showFurigana && (
              <p className="mt-2 font-jp text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                {current.reading}
              </p>
            )}
            {showRomaji && (
              <p className="mt-1 text-xs text-zinc-500">{current.romaji}</p>
            )}
            <p className="mt-3 text-sm font-bold text-zinc-700 dark:text-zinc-200">
              🇮🇩 {current.meaning_id}
            </p>
          </div>

          {/* Step 1 & Step 2 Action Controls */}
          <div className="mt-7 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => speakJapanese(current.jp, { rate: speed })}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-indigo-200 bg-indigo-50 px-6 py-3.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100 sm:w-auto dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              <Volume2 className="h-5 w-5" /> 1. Dengar Contoh Audio
            </button>

            {sttSupported ? (
              <button
                type="button"
                onClick={handleStartListening}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold text-white shadow-sm transition sm:w-auto ${
                  listening
                    ? "animate-pulse bg-red-600 hover:bg-red-700"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {listening ? (
                  <>
                    <MicOff className="h-5 w-5" /> Mendengarkan... (Klik Stop)
                  </>
                ) : (
                  <>
                    <Mic className="h-5 w-5" /> 2. Tekan &amp; Ucapkan
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSelfPractice}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-emerald-700 sm:w-auto"
              >
                <CheckCircle2 className="h-5 w-5" /> Tandai Sudah Latih (+10 XP)
              </button>
            )}
          </div>

          {/* Live Transcript & Evaluation */}
          {micError && (
            <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-center text-xs font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {micError}
            </div>
          )}

          {(transcript || evaluation) && (
            <div className="mt-6 space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-800/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Hasil Deteksi Suaramu:
                  </p>
                  <p className="mt-1 font-jp text-lg font-bold text-zinc-900 dark:text-white">
                    {transcript || "..."}
                  </p>
                </div>

                {evaluation && (
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-2xl px-4 py-2 text-lg font-black ${
                        evaluation.score >= 72
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {evaluation.score}%
                    </span>
                  </div>
                )}
              </div>

              {evaluation && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/70 pt-3 dark:border-zinc-700">
                    <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-zinc-800 dark:text-zinc-200">
                      <Sparkles className="h-4 w-4 text-amber-500" />
                      {evaluation.label} {evaluation.score >= 72 && "(+15 XP)"}
                    </p>
                    <button
                      type="button"
                      onClick={resetAttempt}
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Coba Lagi
                    </button>
                  </div>

                  {/* Character Match Visualization */}
                  <div>
                    <p className="mb-1.5 text-[10px] font-bold uppercase text-zinc-400">
                      Analisis Karakter (Hijau = Jelas, Merah = Perlu Diperjelas):
                    </p>
                    <div className="flex flex-wrap gap-1 font-jp text-base font-bold">
                      {evaluation.charChecks.map((c, i) => (
                        <span
                          key={i}
                          className={`rounded-md px-1.5 py-0.5 ${
                            c.matched
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                              : "bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300"
                          }`}
                        >
                          {c.char}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Pronunciation Tip */}
          <div className="mt-5 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-3.5 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            💡 <strong>Tips Pelafalan:</strong> {current.tip_id}
          </div>

          {/* Prev / Next Navigation */}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => handleNavigate(-1)}
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <ChevronLeft className="h-4 w-4" /> Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => handleNavigate(1)}
              className="inline-flex items-center gap-1 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900"
            >
              Kalimat Berikutnya <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
