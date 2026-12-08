"use client";

import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  Flame,
  Keyboard,
  ListChecks,
  RefreshCw,
  Search,
  Sparkles,
  Table2,
  Volume2,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import {
  CONJUGATION_FORMS,
  KATSUYOU_WORDS,
  conjugateWord,
  generateSmartDistractors,
  isTypedAnswerCorrect,
  type ConjugationFormId,
  type ConjugationResult,
  type KatsuyouWord,
  type WordGroup,
} from "@/lib/katsuyou";
import { speakJapanese } from "@/lib/speech";

type MainTab = "drill" | "cheatsheet" | "explorer";
type CategoryFilter = "all" | "verb" | "adj";
type InputMode = "choice" | "typing";

interface DrillQuestion {
  word: KatsuyouWord;
  formId: ConjugationFormId;
  correct: ConjugationResult;
  options: { kanji: string; reading: string }[];
}

const GROUP_BADGE: Record<WordGroup, { label: string; color: string }> = {
  godan: { label: "Godan (Gol. 1)", color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300" },
  ichidan: { label: "Ichidan (Gol. 2)", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" },
  suru: { label: "Irregular する (Gol. 3)", color: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300" },
  kuru: { label: "Irregular 来る (Gol. 3)", color: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" },
  i_adj: { label: "Kata Sifat-い", color: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300" },
  na_adj: { label: "Kata Sifat-な", color: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300" },
};

const PRESETS: { id: string; label: string; forms: ConjugationFormId[] }[] = [
  { id: "n5_core", label: "Dasar N5 (ます・て・ない・た)", forms: ["masu", "masen", "te", "nai", "ta"] },
  { id: "te_only", label: "Fokus Bentuk て & た", forms: ["te", "ta"] },
  { id: "n4_adv", label: "Lanjutan N4 (可能・意向・ば・受身・使役)", forms: ["potential", "volitional", "conditional", "passive", "causative"] },
  { id: "adj_all", label: "Semua Kata Sifat (い & な)", forms: ["adj_neg", "adj_past", "adj_past_neg", "adj_te"] },
  {
    id: "all",
    label: "Semua Bentuk (Campuran)",
    forms: CONJUGATION_FORMS.map((f) => f.id),
  },
];

function createDeterministicInitialQuestion(): DrillQuestion {
  const word = KATSUYOU_WORDS.find((w) => w.id === "v-nomu") || KATSUYOU_WORDS[0];
  const formId: ConjugationFormId = "te";
  const correct = conjugateWord(word, formId);
  return {
    word,
    formId,
    correct,
    options: [
      { kanji: correct.kanji, reading: correct.reading },
      { kanji: "飲いて", reading: "のいて" },
      { kanji: "飲って", reading: "のって" },
      { kanji: "飲て", reading: "のて" },
    ],
  };
}

function buildRandomQuestion(
  activeForms: ConjugationFormId[],
  category: CategoryFilter,
  lastWordId?: string
): DrillQuestion {
  const eligibleForms = CONJUGATION_FORMS.filter(
    (f) => activeForms.includes(f.id) && (category === "all" || f.category === category)
  );
  const chosenForm =
    eligibleForms[Math.floor(Math.random() * eligibleForms.length)] || CONJUGATION_FORMS[2];

  const isAdjForm = chosenForm.category === "adj";
  let wordPool = KATSUYOU_WORDS.filter((w) =>
    isAdjForm ? w.group === "i_adj" || w.group === "na_adj" : w.group !== "i_adj" && w.group !== "na_adj"
  );
  if (wordPool.length > 1 && lastWordId) {
    wordPool = wordPool.filter((w) => w.id !== lastWordId);
  }
  const word = wordPool[Math.floor(Math.random() * wordPool.length)] || KATSUYOU_WORDS[0];
  const correct = conjugateWord(word, chosenForm.id);
  const distractors = generateSmartDistractors(word, chosenForm.id, correct);
  const options = [{ kanji: correct.kanji, reading: correct.reading }, ...distractors].sort(
    () => Math.random() - 0.5
  );

  return { word, formId: chosenForm.id, correct, options };
}

export default function KatsuyouPage() {
  const { showFurigana, showRomaji, updateProgress } = useApp();
  const [tab, setTab] = useState<MainTab>("drill");

  // Drill state
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [inputMode, setInputMode] = useState<InputMode>("choice");
  const [activeForms, setActiveForms] = useState<ConjugationFormId[]>([
    "masu",
    "masen",
    "te",
    "nai",
    "ta",
    "adj_neg",
    "adj_past",
    "adj_te",
  ]);
  const [question, setQuestion] = useState<DrillQuestion>(createDeterministicInitialQuestion);
  const [answered, setAnswered] = useState<{ isCorrect: boolean; chosenText: string } | null>(null);
  const [typedInput, setTypedInput] = useState("");
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [stats, setStats] = useState({ total: 0, correct: 0 });

  // Explorer state
  const [explorerQuery, setExplorerQuery] = useState("");
  const [selectedWordId, setSelectedWordId] = useState<string>("v-nomu");

  const nextQuestion = useCallback(
    (formsOverride?: ConjugationFormId[], catOverride?: CategoryFilter) => {
      const fList = formsOverride ?? activeForms;
      const cat = catOverride ?? category;
      setQuestion((prev) => buildRandomQuestion(fList, cat, prev.word.id));
      setAnswered(null);
      setTypedInput("");
    },
    [activeForms, category]
  );

  // Randomize client-side once mounted (avoids React hydration mismatch!)
  useEffect(() => {
    setQuestion(buildRandomQuestion(activeForms, category));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentFormMeta = useMemo(
    () => CONJUGATION_FORMS.find((f) => f.id === question.formId) || CONJUGATION_FORMS[0],
    [question.formId]
  );

  const recordAnswer = useCallback(
    (isCorrect: boolean, chosenText: string) => {
      setAnswered({ isCorrect, chosenText });
      setStats((s) => ({ total: s.total + 1, correct: s.correct + (isCorrect ? 1 : 0) }));
      if (isCorrect) {
        setStreak((st) => {
          const next = st + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
        speakJapanese(question.correct.reading);
        updateProgress((prev) => ({
          ...prev,
          xp: prev.xp + 10,
          dailyReviewed: prev.dailyReviewed + 1,
        }));
      } else {
        setStreak(0);
      }
    },
    [question.correct.reading, updateProgress]
  );

  const handleSelectOption = useCallback(
    (opt: { kanji: string; reading: string }) => {
      if (answered) return;
      const isOk = opt.kanji === question.correct.kanji && opt.reading === question.correct.reading;
      recordAnswer(isOk, opt.kanji);
    },
    [answered, question.correct.kanji, question.correct.reading, recordAnswer]
  );

  const handleTypingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answered) {
      nextQuestion();
      return;
    }
    if (!typedInput.trim()) return;
    const isOk = isTypedAnswerCorrect(typedInput, question.correct);
    recordAnswer(isOk, typedInput.trim());
  };

  // Keyboard shortcuts (1-4 for choice, Enter/Space for next)
  useEffect(() => {
    if (tab !== "drill") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!answered && inputMode === "choice" && ["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (question.options[idx]) handleSelectOption(question.options[idx]);
      } else if (answered && (e.key === "Enter" || e.code === "Space")) {
        e.preventDefault();
        nextQuestion();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, answered, inputMode, question.options, handleSelectOption, nextQuestion]);

  const toggleForm = (id: ConjugationFormId) => {
    setActiveForms((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // keep at least 1 active
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  };

  const applyPreset = (forms: ConjugationFormId[]) => {
    const hasVerb = forms.some((id) => CONJUGATION_FORMS.find((f) => f.id === id)?.category === "verb");
    const hasAdj = forms.some((id) => CONJUGATION_FORMS.find((f) => f.id === id)?.category === "adj");
    const nextCat: CategoryFilter = hasVerb && hasAdj ? "all" : hasAdj ? "adj" : "verb";
    setActiveForms(forms);
    setCategory(nextCat);
    nextQuestion(forms, nextCat);
  };

  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

  // Explorer data
  const filteredExplorerWords = useMemo(() => {
    const q = explorerQuery.trim().toLowerCase();
    if (!q) return KATSUYOU_WORDS;
    return KATSUYOU_WORDS.filter(
      (w) =>
        w.word.includes(q) ||
        w.reading.includes(q) ||
        w.meaning_id.toLowerCase().includes(q)
    );
  }, [explorerQuery]);

  const selectedExplorerWord = useMemo(
    () => KATSUYOU_WORDS.find((w) => w.id === selectedWordId) || KATSUYOU_WORDS[0],
    [selectedWordId]
  );

  const explorerForms = useMemo(() => {
    const isAdj = selectedExplorerWord.group === "i_adj" || selectedExplorerWord.group === "na_adj";
    return CONJUGATION_FORMS.filter((f) => f.category === (isAdj ? "adj" : "verb"));
  }, [selectedExplorerWord]);

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" /> Katsuyou Drill (活用練習) • 100% Offline
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-zinc-900 sm:text-3xl dark:text-white">
              Pelatih Konjugasi Kata Kerja &amp; Kata Sifat
            </h1>
            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
              Kuasai perubahan bentuk <span className="font-jp font-bold">ます・て・ない・た・可能・受身・使役</span> dan kata sifat <span className="font-jp font-bold">い・な</span> dengan pengecoh jebakan cerdas.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setTab("drill")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                tab === "drill"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500"
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" /> Latihan Drill
            </button>
            <button
              type="button"
              onClick={() => setTab("cheatsheet")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                tab === "cheatsheet"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500"
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" /> Contekan Rumus
            </button>
            <button
              type="button"
              onClick={() => setTab("explorer")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                tab === "explorer"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                  : "text-zinc-500"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" /> Tabel Kata
            </button>
          </div>
        </div>

        {/* ==================== TAB 1: INTERACTIVE DRILL ==================== */}
        {tab === "drill" && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left / Main Drill Card */}
            <div className="space-y-4 lg:col-span-8">
              {/* Session Stats Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-extrabold text-amber-600 dark:text-amber-400">
                    <Flame className="h-4 w-4 fill-current" /> Streak: {streak}
                  </span>
                  <span className="text-zinc-400">|</span>
                  <span className="font-semibold text-zinc-600 dark:text-zinc-300">
                    Terbaik: {bestStreak}
                  </span>
                  <span className="text-zinc-400">|</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    Akurasi: {accuracy}% ({stats.correct}/{stats.total})
                  </span>
                </div>

                <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800">
                  <button
                    type="button"
                    onClick={() => setInputMode("choice")}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                      inputMode === "choice"
                        ? "bg-white text-indigo-600 shadow-2xs dark:bg-zinc-900 dark:text-indigo-400"
                        : "text-zinc-500"
                    }`}
                  >
                    Pilihan Ganda
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode("typing")}
                    className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                      inputMode === "typing"
                        ? "bg-white text-indigo-600 shadow-2xs dark:bg-zinc-900 dark:text-indigo-400"
                        : "text-zinc-500"
                    }`}
                  >
                    <Keyboard className="h-3 w-3" /> Mode Ketik
                  </button>
                </div>
              </div>

              {/* Active Prompt Card */}
              <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${GROUP_BADGE[question.word.group].color}`}
                    >
                      {GROUP_BADGE[question.word.group].label}
                    </span>
                    <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-[11px] font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      JLPT {question.word.jlpt_level}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakJapanese(question.word.reading)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Dengar Kata Dasar
                  </button>
                </div>

                {/* Base Word + Target Transformation Banner */}
                <div className="mt-6 text-center">
                  <p className="font-jp text-5xl font-bold text-zinc-900 sm:text-6xl dark:text-white">
                    {question.word.word}
                  </p>
                  <div className="mt-2 flex items-center justify-center gap-2 text-sm">
                    {showFurigana && (
                      <span className="font-jp font-semibold text-indigo-600 dark:text-indigo-400">
                        {question.word.reading}
                      </span>
                    )}
                    <span className="text-zinc-500">— {question.word.meaning_id}</span>
                  </div>

                  <div className="mx-auto mt-5 inline-flex flex-col items-center rounded-2xl border border-red-200/80 bg-red-50/80 px-5 py-3 dark:border-red-900/60 dark:bg-red-950/30">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-red-600 dark:text-red-400">
                      Ubah ke bentuk:
                    </span>
                    <span className="mt-0.5 text-base font-black text-zinc-900 sm:text-lg dark:text-white">
                      {currentFormMeta.name}{" "}
                      <span className="font-jp text-sm font-bold text-red-600 dark:text-red-400">
                        ({currentFormMeta.jpName})
                      </span>
                    </span>
                    <span className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                      {currentFormMeta.shortDesc}
                    </span>
                  </div>
                </div>

                {/* Choice Mode vs Typing Mode */}
                {inputMode === "choice" ? (
                  <div className="mt-7 grid gap-3 sm:grid-cols-2">
                    {question.options.map((opt, idx) => {
                      const isCorrect =
                        opt.kanji === question.correct.kanji &&
                        opt.reading === question.correct.reading;
                      const isChosen = answered?.chosenText === opt.kanji;
                      let btnStyle =
                        "border-zinc-200 bg-zinc-50/70 hover:border-indigo-500 hover:bg-indigo-50/40 dark:border-zinc-700 dark:bg-zinc-800/70";
                      if (answered) {
                        if (isCorrect) {
                          btnStyle =
                            "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200";
                        } else if (isChosen) {
                          btnStyle =
                            "border-red-500 bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-200";
                        } else {
                          btnStyle = "border-zinc-200 opacity-50 dark:border-zinc-800";
                        }
                      }
                      return (
                        <button
                          key={`${opt.kanji}-${idx}`}
                          type="button"
                          disabled={!!answered}
                          onClick={() => handleSelectOption(opt)}
                          className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${btnStyle}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white text-[11px] font-bold text-zinc-500 shadow-2xs dark:bg-zinc-900">
                              {idx + 1}
                            </span>
                            <div>
                              <p className="font-jp text-lg font-bold">{opt.kanji}</p>
                              {showFurigana && opt.reading !== opt.kanji && (
                                <p className="font-jp text-xs text-zinc-500">{opt.reading}</p>
                              )}
                            </div>
                          </div>
                          {answered && isCorrect && (
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                          )}
                          {answered && isChosen && !isCorrect && (
                            <XCircle className="h-5 w-5 shrink-0 text-red-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <form onSubmit={handleTypingSubmit} className="mt-7 space-y-3">
                    <div className="flex gap-2">
                      <input
                        autoFocus
                        disabled={!!answered}
                        value={typedInput}
                        onChange={(e) => setTypedInput(e.target.value)}
                        placeholder="Ketik jawaban (Hiragana, Kanji, atau Romaji: mis. nonde)..."
                        className="flex-1 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3.5 font-jp text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-zinc-700 dark:bg-zinc-800"
                      />
                      {!answered && (
                        <button
                          type="submit"
                          className="rounded-2xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white hover:bg-indigo-700"
                        >
                          Cek
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      Mendukung input <strong>Kanji</strong> ({question.correct.kanji.slice(0, 1)}...),{" "}
                      <strong>Hiragana</strong>, maupun <strong>Romaji</strong> tanpa perlu keyboard Jepang!
                    </p>
                  </form>
                )}

                {/* Instant Explanation Feedback */}
                {answered && (
                  <div className="mt-6 space-y-4">
                    <div
                      className={`rounded-2xl border p-4 text-xs leading-relaxed ${
                        answered.isCorrect
                          ? "border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                          : "border-red-200 bg-red-50/70 text-red-950 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-extrabold">
                          {answered.isCorrect ? "✓ Benar! (+10 XP)" : "✗ Belum tepat"}
                        </p>
                        <button
                          type="button"
                          onClick={() => speakJapanese(question.correct.reading)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-[11px] font-bold text-indigo-700 shadow-2xs dark:bg-zinc-900 dark:text-indigo-300"
                        >
                          <Volume2 className="h-3.5 w-3.5" /> {question.correct.kanji} ({question.correct.reading})
                        </button>
                      </div>
                      <p className="mt-2 font-jp text-sm font-bold">
                        Jawaban benar: {question.correct.kanji}{" "}
                        <span className="font-normal opacity-80">
                          ({question.correct.reading}
                          {showRomaji ? ` / ${question.correct.romaji}` : ""})
                        </span>
                      </p>
                      <p className="mt-1.5">
                        <strong>Rumus:</strong> {question.correct.ruleExplanation}
                      </p>
                      {question.word.trapNote && (
                        <p className="mt-1.5 flex items-start gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{question.word.trapNote}</span>
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => nextQuestion()}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-xs hover:bg-indigo-700"
                    >
                      <RefreshCw className="h-4 w-4" /> Soal Berikutnya (Enter) →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Filter & Preset Panel */}
            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
                  Paket Latihan Cepat
                </p>
                <div className="mt-3 space-y-1.5">
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p.forms)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-left text-xs font-semibold text-zinc-700 transition hover:border-indigo-400 hover:bg-indigo-50/60 dark:border-zinc-800 dark:bg-zinc-800/70 dark:text-zinc-200"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
                  Pilih Bentuk yang Dilatih ({activeForms.length})
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {CONJUGATION_FORMS.map((f) => {
                    const active = activeForms.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => toggleForm(f.id)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                          active
                            ? "bg-indigo-600 text-white"
                            : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
                        }`}
                      >
                        {f.jpName}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCategory("all");
                    nextQuestion(activeForms, "all");
                  }}
                  className="mt-4 w-full rounded-xl border border-indigo-200 bg-indigo-50 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"
                >
                  Terapkan &amp; Acak Soal Baru
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: CHEAT SHEET ==================== */}
        {tab === "cheatsheet" && (
          <div className="grid gap-5 md:grid-cols-2">
            {/* Te-form Cheat Sheet */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <span className="rounded-md bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-300">
                Wajib Hafal JLPT N5
              </span>
              <h2 className="mt-3 text-lg font-extrabold text-zinc-900 dark:text-white">
                Rumus Bentuk て (Godan / Golongan 1)
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Untuk Bentuk た, polanya persis sama — cukup ganti <strong>て → た</strong> dan <strong>で → だ</strong>!
              </p>

              <div className="mt-4 space-y-2 text-xs">
                {[
                  { end: "う・つ・る", change: "って", ex: "買う→買って, 待つ→待って, 帰る→帰って" },
                  { end: "ぶ・む・ぬ", change: "んで", ex: "遊ぶ→遊んで, 飲む→飲んで, 死ぬ→死んで" },
                  { end: "く", change: "いて", ex: "書く→書いて, 聞く→聞いて" },
                  { end: "ぐ", change: "いで", ex: "泳ぐ→泳いで, 急ぐ→急いで" },
                  { end: "す", change: "して", ex: "話す→話して, 出す→出して" },
                  { end: "行く (Khusus!)", change: "行って", ex: "Satu-satunya pengecualian akhiran く!" },
                ].map((r) => (
                  <div
                    key={r.end}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-zinc-50 px-3.5 py-2.5 dark:bg-zinc-800/70"
                  >
                    <span className="font-jp font-bold text-zinc-900 dark:text-white">
                      {r.end} → <span className="text-red-600 dark:text-red-400">{r.change}</span>
                    </span>
                    <span className="font-jp text-[11px] text-zinc-500">{r.ex}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3 Verb Groups + Traps */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <span className="rounded-md bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Cara Membedakan Golongan
              </span>
              <h2 className="mt-3 text-lg font-extrabold text-zinc-900 dark:text-white">
                Golongan 1, 2, 3 &amp; Jebakan Umum
              </h2>

              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-xl bg-emerald-50/70 p-3.5 dark:bg-emerald-950/30">
                  <p className="font-bold text-emerald-800 dark:text-emerald-300">
                    Golongan 2 (Ichidan) — Paling Mudah!
                  </p>
                  <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                    Berakhiran bunyi <strong>-iru / -eru</strong> (食べる, 見る, 寝る, 起きる). Cukup hapus <strong>る</strong> lalu tambah <strong>ます / て / ない / た / られる</strong>.
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50/70 p-3.5 dark:bg-amber-950/30">
                  <p className="font-bold text-amber-800 dark:text-amber-300">
                    ⚠️ Kata Kerja &quot;Ichidan Palsu&quot; (Sebenarnya Godan!)
                  </p>
                  <p className="mt-1 font-jp text-zinc-700 dark:text-zinc-300">
                    <strong>帰る (kaeru)</strong>, <strong>走る (hashiru)</strong>, <strong>入る (hairu)</strong>, <strong>知る (shiru)</strong>, <strong>切る (kiru)</strong> → semuanya <strong>Godan</strong> (帰って, 入らない, 知っている)!
                  </p>
                </div>

                <div className="rounded-xl bg-rose-50/70 p-3.5 dark:bg-rose-950/30">
                  <p className="font-bold text-rose-800 dark:text-rose-300">
                    Golongan 3 (Irregular) — Hanya 2 Kata!
                  </p>
                  <p className="mt-1 font-jp text-zinc-700 dark:text-zinc-300">
                    <strong>する</strong> (します・して・しない・できる) dan <strong>来る (くる)</strong> (来ます[きます]・来て[きて]・来ない[こない]).
                  </p>
                </div>
              </div>
            </div>

            {/* Adjective Cheat Sheet */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs md:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                Perbandingan Kata Sifat-い vs Kata Sifat-な
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 text-xs">
                <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 dark:border-sky-900/50 dark:bg-sky-950/20">
                  <p className="text-sm font-extrabold text-sky-700 dark:text-sky-300">
                    Kata Sifat-い (Contoh: 高い / takai)
                  </p>
                  <ul className="mt-2.5 space-y-1.5 font-jp text-zinc-700 dark:text-zinc-300">
                    <li>• Negatif: 高<strong>くない</strong> (tidak mahal)</li>
                    <li>• Lampau: 高<strong>かった</strong> (dulu mahal)</li>
                    <li>• Lampau Negatif: 高<strong>くなかった</strong></li>
                    <li>• Sambung: 高<strong>くて</strong> (mahal dan ...)</li>
                    <li className="font-sans font-semibold text-amber-700 dark:text-amber-300">
                      ⚠️ Khusus <strong>いい</strong> → よくない / よかった / よくて!
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4 dark:border-violet-900/50 dark:bg-violet-950/20">
                  <p className="text-sm font-extrabold text-violet-700 dark:text-violet-300">
                    Kata Sifat-な (Contoh: 静か / shizuka)
                  </p>
                  <ul className="mt-2.5 space-y-1.5 font-jp text-zinc-700 dark:text-zinc-300">
                    <li>• Negatif: 静か<strong>じゃない</strong> (tidak tenang)</li>
                    <li>• Lampau: 静か<strong>だった</strong> (dulu tenang)</li>
                    <li>• Lampau Negatif: 静か<strong>じゃなかった</strong></li>
                    <li>• Sambung: 静か<strong>で</strong> (tenang dan ...)</li>
                    <li className="font-sans font-semibold text-amber-700 dark:text-amber-300">
                      ⚠️ Jebakan berakhiran い tapi Sifat-な: <strong>きれい</strong>, <strong>有名 (ゆうめい)</strong>, <strong>嫌い (きらい)</strong>!
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: CONJUGATOR EXPLORER ==================== */}
        {tab === "explorer" && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Word Picker */}
            <div className="space-y-3 lg:col-span-4">
              <div className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
                <Search className="h-4 w-4 text-zinc-400" />
                <input
                  value={explorerQuery}
                  onChange={(e) => setExplorerQuery(e.target.value)}
                  placeholder="Cari kata kerja atau sifat..."
                  className="w-full bg-transparent text-xs outline-none dark:text-white"
                />
              </div>

              <div className="max-h-[480px] space-y-1.5 overflow-y-auto pr-1">
                {filteredExplorerWords.map((w) => {
                  const active = w.id === selectedExplorerWord.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setSelectedWordId(w.id)}
                      className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition ${
                        active
                          ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/50"
                          : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
                      }`}
                    >
                      <div>
                        <span className="font-jp text-base font-bold text-zinc-900 dark:text-white">
                          {w.word}
                        </span>{" "}
                        <span className="font-jp text-xs text-zinc-500">({w.reading})</span>
                        <p className="text-[11px] text-zinc-500">{w.meaning_id}</p>
                      </div>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${GROUP_BADGE[w.group].color}`}
                      >
                        {w.jlpt_level}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Full Conjugation Table */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-8 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 pb-4 dark:border-zinc-800">
                <div>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${GROUP_BADGE[selectedExplorerWord.group].color}`}
                  >
                    {GROUP_BADGE[selectedExplorerWord.group].label}
                  </span>
                  <h2 className="mt-2 font-jp text-3xl font-bold text-zinc-900 dark:text-white">
                    {selectedExplorerWord.word}{" "}
                    <span className="text-base font-medium text-indigo-600 dark:text-indigo-400">
                      ({selectedExplorerWord.reading})
                    </span>
                  </h2>
                  <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">
                    {selectedExplorerWord.meaning_id}
                  </p>
                  {selectedExplorerWord.trapNote && (
                    <p className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                      ⚠️ {selectedExplorerWord.trapNote}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => speakJapanese(selectedExplorerWord.reading)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <Volume2 className="h-4 w-4" /> Putar Kata Dasar
                </button>
              </div>

              <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
                {explorerForms.map((f) => {
                  const res = conjugateWord(selectedExplorerWord, f.id);
                  return (
                    <div
                      key={f.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                          {f.name}{" "}
                          <span className="font-jp text-[11px] text-zinc-400">({f.jpName})</span>
                        </p>
                        <p className="text-[11px] text-zinc-500">{res.ruleExplanation}</p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="text-right">
                          <p className="font-jp text-base font-extrabold text-indigo-700 dark:text-indigo-300">
                            {res.kanji}
                          </p>
                          <p className="font-jp text-[11px] text-zinc-500">
                            {res.reading}
                            {showRomaji ? ` • ${res.romaji}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakJapanese(res.reading)}
                          className="rounded-xl bg-zinc-100 p-2 text-indigo-600 hover:bg-indigo-100 dark:bg-zinc-800 dark:text-indigo-400"
                          title={`Dengar ${res.kanji}`}
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
