"use client";

import { CheckCircle2, Flame, Grid, HelpCircle, Volume2, XCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import { speakJapanese } from "@/lib/speech";

interface KanaChar {
  h: string;
  k: string;
  r: string;
  group: "basic" | "dakuten";
}

const KANA_DATA: KanaChar[] = [
  // Basic 46
  { h: "あ", k: "ア", r: "a", group: "basic" },
  { h: "い", k: "イ", r: "i", group: "basic" },
  { h: "う", k: "ウ", r: "u", group: "basic" },
  { h: "え", k: "エ", r: "e", group: "basic" },
  { h: "お", k: "オ", r: "o", group: "basic" },
  { h: "か", k: "カ", r: "ka", group: "basic" },
  { h: "き", k: "キ", r: "ki", group: "basic" },
  { h: "く", k: "ク", r: "ku", group: "basic" },
  { h: "け", k: "ケ", r: "ke", group: "basic" },
  { h: "こ", k: "コ", r: "ko", group: "basic" },
  { h: "さ", k: "サ", r: "sa", group: "basic" },
  { h: "し", k: "シ", r: "shi", group: "basic" },
  { h: "す", k: "ス", r: "su", group: "basic" },
  { h: "せ", k: "セ", r: "se", group: "basic" },
  { h: "そ", k: "ソ", r: "so", group: "basic" },
  { h: "た", k: "タ", r: "ta", group: "basic" },
  { h: "ち", k: "チ", r: "chi", group: "basic" },
  { h: "つ", k: "ツ", r: "tsu", group: "basic" },
  { h: "て", k: "テ", r: "te", group: "basic" },
  { h: "と", k: "ト", r: "to", group: "basic" },
  { h: "な", k: "ナ", r: "na", group: "basic" },
  { h: "に", k: "ニ", r: "ni", group: "basic" },
  { h: "ぬ", k: "ヌ", r: "nu", group: "basic" },
  { h: "ね", k: "ネ", r: "ne", group: "basic" },
  { h: "の", k: "ノ", r: "no", group: "basic" },
  { h: "は", k: "ハ", r: "ha", group: "basic" },
  { h: "ひ", k: "ヒ", r: "hi", group: "basic" },
  { h: "ふ", k: "フ", r: "fu", group: "basic" },
  { h: "へ", k: "ヘ", r: "he", group: "basic" },
  { h: "ほ", k: "ホ", r: "ho", group: "basic" },
  { h: "ま", k: "マ", r: "ma", group: "basic" },
  { h: "み", k: "ミ", r: "mi", group: "basic" },
  { h: "む", k: "ム", r: "mu", group: "basic" },
  { h: "め", k: "メ", r: "me", group: "basic" },
  { h: "も", k: "モ", r: "mo", group: "basic" },
  { h: "や", k: "ヤ", r: "ya", group: "basic" },
  { h: "ゆ", k: "ユ", r: "yu", group: "basic" },
  { h: "よ", k: "ヨ", r: "yo", group: "basic" },
  { h: "ら", k: "ラ", r: "ra", group: "basic" },
  { h: "り", k: "リ", r: "ri", group: "basic" },
  { h: "る", k: "ル", r: "ru", group: "basic" },
  { h: "れ", k: "レ", r: "re", group: "basic" },
  { h: "ろ", k: "ロ", r: "ro", group: "basic" },
  { h: "わ", k: "ワ", r: "wa", group: "basic" },
  { h: "を", k: "ヲ", r: "wo", group: "basic" },
  { h: "ん", k: "ン", r: "n", group: "basic" },
  // Dakuten & Handakuten
  { h: "が", k: "ガ", r: "ga", group: "dakuten" },
  { h: "ぎ", k: "ギ", r: "gi", group: "dakuten" },
  { h: "ぐ", k: "グ", r: "gu", group: "dakuten" },
  { h: "げ", k: "ゲ", r: "ge", group: "dakuten" },
  { h: "ご", k: "ゴ", r: "go", group: "dakuten" },
  { h: "ざ", k: "ザ", r: "za", group: "dakuten" },
  { h: "じ", k: "ジ", r: "ji", group: "dakuten" },
  { h: "ず", k: "ズ", r: "zu", group: "dakuten" },
  { h: "ぜ", k: "ゼ", r: "ze", group: "dakuten" },
  { h: "ぞ", k: "ゾ", r: "zo", group: "dakuten" },
  { h: "だ", k: "ダ", r: "da", group: "dakuten" },
  { h: "ぢ", k: "ヂ", r: "ji (di)", group: "dakuten" },
  { h: "づ", k: "ヅ", r: "zu (du)", group: "dakuten" },
  { h: "で", k: "デ", r: "de", group: "dakuten" },
  { h: "ど", k: "ド", r: "do", group: "dakuten" },
  { h: "ば", k: "バ", r: "ba", group: "dakuten" },
  { h: "び", k: "ビ", r: "bi", group: "dakuten" },
  { h: "ぶ", k: "ブ", r: "bu", group: "dakuten" },
  { h: "べ", k: "ベ", r: "be", group: "dakuten" },
  { h: "ぼ", k: "ボ", r: "bo", group: "dakuten" },
  { h: "ぱ", k: "パ", r: "pa", group: "dakuten" },
  { h: "ぴ", k: "ピ", r: "pi", group: "dakuten" },
  { h: "ぷ", k: "プ", r: "pu", group: "dakuten" },
  { h: "ぺ", k: "ペ", r: "pe", group: "dakuten" },
  { h: "ぽ", k: "ポ", r: "po", group: "dakuten" },
];

function makeQuizQuestion(script: "hiragana" | "katakana") {
  const pool = KANA_DATA.filter((x) => x.group === "basic");
  const target = pool[Math.floor(Math.random() * pool.length)];
  const distractors = pool
    .filter((x) => x.r !== target.r)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  const options = [target, ...distractors].sort(() => Math.random() - 0.5);
  return {
    char: script === "hiragana" ? target.h : target.k,
    correctRomaji: target.r,
    options: options.map((o) => o.r),
  };
}

export default function KanaPage() {
  const { updateProgress } = useApp();
  const [script, setScript] = useState<"hiragana" | "katakana">("hiragana");
  const [mode, setMode] = useState<"chart" | "quiz">("chart");
  const [group, setGroup] = useState<"basic" | "dakuten">("basic");

  const [quizQ, setQuizQ] = useState({
    char: "あ",
    correctRomaji: "a",
    options: ["a", "i", "u", "e"],
  });
  const [selected, setSelected] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setQuizQ(makeQuizQuestion(script));
    setSelected(null);
    return () => {
      if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    };
  }, [script]);

  const visibleChars = useMemo(
    () => KANA_DATA.filter((c) => c.group === group),
    [group]
  );

  const handleQuizAnswer = (opt: string) => {
    if (selected) return;
    setSelected(opt);
    const isOk = opt === quizQ.correctRomaji;
    if (isOk) {
      setStreak((s) => s + 1);
      speakJapanese(quizQ.char);
      updateProgress((prev) => ({
        ...prev,
        xp: prev.xp + 5,
        dailyReviewed: prev.dailyReviewed + 1,
      }));
    } else {
      setStreak(0);
    }
    if (nextTimerRef.current) clearTimeout(nextTimerRef.current);
    nextTimerRef.current = setTimeout(() => {
      setSelected(null);
      setQuizQ(makeQuizQuestion(script));
    }, 850);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
              Fondasi JLPT N5 • Pemula
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-zinc-900 sm:text-3xl dark:text-white">
              Master Hiragana &amp; Katakana (あ / ア)
            </h1>
            <p className="mt-1 text-xs text-zinc-500">
              Klik huruf mana saja untuk mendengar pelafalan native `ja-JP`, lalu uji refleks membacamu di Kuis Kilat!
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="inline-flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
              <button
                onClick={() => {
                  setScript("hiragana");
                  setQuizQ(makeQuizQuestion("hiragana"));
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  script === "hiragana"
                    ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                    : "text-zinc-500"
                }`}
              >
                ひらがな (Hiragana)
              </button>
              <button
                onClick={() => {
                  setScript("katakana");
                  setQuizQ(makeQuizQuestion("katakana"));
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  script === "katakana"
                    ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                    : "text-zinc-500"
                }`}
              >
                カタカナ (Katakana)
              </button>
            </div>

            <div className="inline-flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
              <button
                onClick={() => setMode("chart")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mode === "chart"
                    ? "bg-indigo-600 text-white"
                    : "text-zinc-600 dark:text-zinc-300"
                }`}
              >
                <Grid className="h-3.5 w-3.5" /> Tabel
              </button>
              <button
                onClick={() => setMode("quiz")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  mode === "quiz"
                    ? "bg-indigo-600 text-white"
                    : "text-zinc-600 dark:text-zinc-300"
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" /> Kuis Kilat
              </button>
            </div>
          </div>
        </div>

        {mode === "chart" ? (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button
                onClick={() => setGroup("basic")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  group === "basic"
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                    : "border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                46 Huruf Dasar (Gojuon)
              </button>
              <button
                onClick={() => setGroup("dakuten")}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  group === "dakuten"
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                    : "border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                25 Dakuten &amp; Handakuten (゛ / ゜)
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
              {visibleChars.map((c) => {
                const glyph = script === "hiragana" ? c.h : c.k;
                const pair = script === "hiragana" ? c.k : c.h;
                return (
                  <button
                    key={c.h}
                    onClick={() => speakJapanese(glyph)}
                    className="group relative flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-2xs transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <Volume2 className="absolute top-2 right-2 h-3 w-3 text-zinc-300 transition group-hover:text-indigo-500" />
                    <span className="font-jp text-3xl font-bold text-zinc-900 sm:text-4xl dark:text-white">
                      {glyph}
                    </span>
                    <span className="mt-1 text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                      {c.r}
                    </span>
                    <span className="font-jp text-[10px] text-zinc-400">{pair}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-md rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-zinc-400">
                Tebak {script === "hiragana" ? "Hiragana" : "Katakana"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                <Flame className="h-3.5 w-3.5 fill-current" /> Streak: {streak}
              </span>
            </div>

            <div className="my-8 flex flex-col items-center">
              <span className="font-jp text-8xl font-bold text-zinc-900 dark:text-white">
                {quizQ.char}
              </span>
              <button
                onClick={() => speakJapanese(quizQ.char)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
              >
                <Volume2 className="h-3.5 w-3.5" /> Dengar Suara
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {quizQ.options.map((opt) => {
                const isCorrect = opt === quizQ.correctRomaji;
                const isChosen = selected === opt;
                let cls =
                  "border-zinc-200 bg-zinc-50 hover:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800";
                if (selected) {
                  if (isCorrect)
                    cls = "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200";
                  else if (isChosen)
                    cls = "border-red-500 bg-red-50 text-red-800 dark:bg-red-950/50 dark:text-red-200";
                }
                return (
                  <button
                    key={opt}
                    disabled={!!selected}
                    onClick={() => handleQuizAnswer(opt)}
                    className={`flex items-center justify-center gap-2 rounded-2xl border py-4 text-lg font-black transition ${cls}`}
                  >
                    <span>{opt}</span>
                    {selected && isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                    {selected && isChosen && !isCorrect && (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
