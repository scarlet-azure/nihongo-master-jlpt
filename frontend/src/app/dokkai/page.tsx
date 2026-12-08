"use client";

import Link from "next/link";
import {
  BookOpen,
  BookmarkCheck,
  BookmarkPlus,
  Brain,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Play,
  Square,
  Trash2,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useApp } from "@/components/Providers";
import {
  DOKKAI_ARTICLES,
  sentenceToJapanese,
  type DokkaiArticle,
  type DokkaiSentence,
  type DokkaiToken,
} from "@/data/dokkaiArticles";
import { speakJapanese, stopSpeech } from "@/lib/speech";
import { JLPT_LEVELS, type JlptLevel, type SavedDokkaiWord } from "@/types/jlpt";

const SPEEDS = [0.75, 1.0, 1.25];

interface ActiveLookup {
  token: DokkaiToken;
  sentence: DokkaiSentence;
  article: DokkaiArticle;
}

export default function DokkaiReaderPage() {
  const { showFurigana, showRomaji, progress, updateProgress } = useApp();

  const [levelFilter, setLevelFilter] = useState<"ALL" | JlptLevel>("ALL");
  const [selectedArticleId, setSelectedArticleId] = useState<string>(DOKKAI_ARTICLES[0].id);
  const [lookup, setLookup] = useState<ActiveLookup | null>(null);
  const [showAllTranslations, setShowAllTranslations] = useState(false);
  const [visibleTranslations, setVisibleTranslations] = useState<Record<string, boolean>>({});
  const [fontScale, setFontScale] = useState<"normal" | "large">("normal");

  // Audio playback state
  const [speed, setSpeed] = useState(0.95);
  const [isReadingAll, setIsReadingAll] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const cancelReadRef = useRef<boolean>(false);

  // Comprehension quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const filteredArticles = useMemo(() => {
    if (levelFilter === "ALL") return DOKKAI_ARTICLES;
    return DOKKAI_ARTICLES.filter((a) => a.jlpt_level === levelFilter);
  }, [levelFilter]);

  const article = useMemo(
    () =>
      filteredArticles.find((a) => a.id === selectedArticleId) ||
      filteredArticles[0] ||
      DOKKAI_ARTICLES[0],
    [filteredArticles, selectedArticleId]
  );

  const savedWords = progress.savedDokkaiWords || [];
  const completedIds = progress.completedDokkaiIds || [];
  const isArticleDone = completedIds.includes(article.id);

  // Stop speech when leaving page or switching article
  useEffect(() => {
    return () => {
      cancelReadRef.current = true;
      stopSpeech();
    };
  }, []);

  const stopReadingAll = () => {
    cancelReadRef.current = true;
    stopSpeech();
    setIsReadingAll(false);
    setActiveSentenceIdx(null);
  };

  const handleSelectArticle = (id: string) => {
    stopReadingAll();
    setSelectedArticleId(id);
    setLookup(null);
    setVisibleTranslations({});
    setQuizAnswers({});
  };

  const handleReadAll = () => {
    if (isReadingAll) {
      stopReadingAll();
      return;
    }
    cancelReadRef.current = false;
    setIsReadingAll(true);

    const playIdx = (idx: number) => {
      if (cancelReadRef.current || idx >= article.sentences.length) {
        setIsReadingAll(false);
        setActiveSentenceIdx(null);
        return;
      }
      setActiveSentenceIdx(idx);
      const text = sentenceToJapanese(article.sentences[idx]);
      speakJapanese(text, {
        rate: speed,
        onEnd: () => {
          if (!cancelReadRef.current) {
            setTimeout(() => playIdx(idx + 1), 400);
          }
        },
      });
    };
    playIdx(0);
  };

  const getDokkaiWordId = (surface: string) => `dokkai-${surface}`;

  const isTokenSaved = (surface: string) =>
    savedWords.some((w) => w.id === getDokkaiWordId(surface));

  const toggleSaveToFsrs = (item: ActiveLookup) => {
    const id = getDokkaiWordId(item.token.surface);
    const exists = isTokenSaved(item.token.surface);

    updateProgress((prev) => {
      const currentSaved = prev.savedDokkaiWords || [];
      if (exists) {
        const nextCards = { ...prev.srsCards };
        delete nextCards[id];
        return {
          ...prev,
          savedDokkaiWords: currentSaved.filter((w) => w.id !== id),
          srsCards: nextCards,
        };
      }
      const newWord: SavedDokkaiWord = {
        id,
        surface: item.token.surface,
        reading: item.token.reading || item.token.surface,
        romaji: item.token.romaji || "",
        meaning_id: item.token.meaning_id || "",
        pos: item.token.pos || "Kosakata",
        jlpt_level: item.token.jlpt || item.article.jlpt_level,
        context_jp: sentenceToJapanese(item.sentence),
        context_id: item.sentence.translation_id,
        article_title: item.article.title_id,
        saved_at: new Date().toISOString(),
      };
      return {
        ...prev,
        xp: prev.xp + 5,
        savedDokkaiWords: [newWord, ...currentSaved],
      };
    });
  };

  const handleMarkCompleted = () => {
    if (isArticleDone) return;
    updateProgress((prev) => ({
      ...prev,
      xp: prev.xp + 30,
      dailyReviewed: prev.dailyReviewed + 3,
      completedDokkaiIds: Array.from(new Set([...(prev.completedDokkaiIds || []), article.id])),
    }));
  };

  const handleAnswerQuestion = (qIdx: number, optIdx: number, correctIdx: number) => {
    const key = `${article.id}-${qIdx}`;
    if (quizAnswers[key] !== undefined) return;
    setQuizAnswers((prev) => ({ ...prev, [key]: optIdx }));
    if (optIdx === correctIdx) {
      updateProgress((prev) => ({
        ...prev,
        xp: prev.xp + 15,
        dailyReviewed: prev.dailyReviewed + 1,
      }));
    }
  };

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <BookOpen className="h-3.5 w-3.5" /> Ruang Baca Interaktif (読解 / Dokkai)
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-zinc-900 sm:text-3xl dark:text-white">
              Baca Artikel Jepang &amp; Simpan Kata ke FSRS
            </h1>
            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
              Klik kata bergaris bawah di dalam bacaan untuk melihat arti, cara baca, audio, lalu simpan langsung ke deck FSRS!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-xl border border-zinc-200 bg-white px-3 py-2 font-bold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
              ✓ {completedIds.length}/{DOKKAI_ARTICLES.length} Artikel Selesai
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 font-bold text-white hover:bg-indigo-700"
            >
              <Brain className="h-4 w-4" /> FSRS Dokkai ({savedWords.length})
            </Link>
          </div>
        </div>

        {/* Level Filter & Article Picker Strip */}
        <section className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", ...JLPT_LEVELS] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  levelFilter === lvl
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                {lvl === "ALL" ? `Semua Level (${DOKKAI_ARTICLES.length})` : `JLPT ${lvl}`}
              </button>
            ))}
          </div>

          <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
            {filteredArticles.map((a) => {
              const active = a.id === article.id;
              const done = completedIds.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => handleSelectArticle(a.id)}
                  className={`flex w-64 shrink-0 flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                    active
                      ? "border-indigo-500 bg-white shadow-md ring-2 ring-indigo-500/20 dark:bg-zinc-900"
                      : "border-zinc-200 bg-white/80 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-black text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {a.jlpt_level} • {a.category}
                      </span>
                      {done && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                    </div>
                    <p className="mt-2 line-clamp-1 font-jp text-sm font-bold text-zinc-900 dark:text-white">
                      {a.title_jp}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-500">{a.title_id}</p>
                  </div>
                  <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-zinc-400">
                    <Clock className="h-3 w-3" /> {a.read_minutes} menit baca
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main 2-Column Reader + Lookup Sidebar */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Article Reading Canvas */}
          <div className="space-y-6 lg:col-span-8">
            <article className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
              {/* Article Title Header */}
              <div className="border-b border-zinc-100 pb-5 dark:border-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                    JLPT {article.jlpt_level} • {article.category}
                  </span>
                  <span className="text-xs text-zinc-400">{article.read_minutes} menit baca</span>
                </div>
                <h2 className="mt-3 font-jp text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-white">
                  {article.title_jp}
                </h2>
                {showFurigana && (
                  <p className="mt-1 font-jp text-xs text-indigo-600 dark:text-indigo-400">
                    {article.title_reading}
                  </p>
                )}
                <p className="mt-1.5 text-sm font-semibold text-zinc-600 dark:text-zinc-300">
                  {article.title_id}
                </p>
                <p className="mt-2 text-xs text-zinc-500">{article.summary_id}</p>

                {/* Reader Controls Toolbar */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReadAll}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition ${
                      isReadingAll
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-indigo-600 hover:bg-indigo-700"
                    }`}
                  >
                    {isReadingAll ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" /> Berhenti
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" /> Bacakan Artikel
                      </>
                    )}
                  </button>

                  <div className="inline-flex rounded-xl bg-zinc-100 p-0.5 dark:bg-zinc-800">
                    {SPEEDS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSpeed(s)}
                        className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${
                          speed === s
                            ? "bg-white text-indigo-600 shadow-2xs dark:bg-zinc-900 dark:text-indigo-400"
                            : "text-zinc-500"
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAllTranslations((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    {showAllTranslations ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Sembunyi Arti
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Terjemahan
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFontScale((f) => (f === "normal" ? "large" : "normal"))
                    }
                    className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                    title="Ubah ukuran huruf bacaan"
                  >
                    {fontScale === "normal" ? "A+" : "A-"}
                  </button>
                </div>
              </div>

              {/* Tokenized Sentences */}
              <div className="mt-6 space-y-5">
                {article.sentences.map((sent, sIdx) => {
                  const isActive = activeSentenceIdx === sIdx;
                  const showTrans = showAllTranslations || !!visibleTranslations[sent.id];
                  return (
                    <div
                      key={sent.id}
                      className={`rounded-2xl p-4 transition ${
                        isActive
                          ? "bg-indigo-50/90 ring-2 ring-indigo-500 dark:bg-indigo-950/50"
                          : "bg-zinc-50/70 dark:bg-zinc-800/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p
                          className={`font-jp leading-[2.3] font-medium text-zinc-900 dark:text-zinc-100 ${
                            fontScale === "large" ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
                          }`}
                        >
                          {sent.tokens.map((tok, tIdx) => {
                            if (!tok.clickable) {
                              return <span key={tIdx}>{tok.surface}</span>;
                            }
                            const isSelected =
                              lookup?.token.surface === tok.surface &&
                              lookup?.sentence.id === sent.id;
                            const isSaved = isTokenSaved(tok.surface);
                            return (
                              <button
                                key={tIdx}
                                type="button"
                                onClick={() => setLookup({ token: tok, sentence: sent, article })}
                                className={`mx-0.5 inline rounded-md px-0.5 underline decoration-dotted underline-offset-4 transition ${
                                  isSelected
                                    ? "bg-indigo-600 text-white decoration-transparent"
                                    : isSaved
                                      ? "bg-emerald-100/80 text-emerald-900 decoration-emerald-500 hover:bg-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-200"
                                      : "decoration-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-950/80"
                                }`}
                              >
                                <ruby>
                                  {tok.surface}
                                  {showFurigana && tok.reading && tok.reading !== tok.surface && (
                                    <rt
                                      className={`text-[10px] font-semibold ${
                                        isSelected
                                          ? "text-indigo-100"
                                          : "text-indigo-600 dark:text-indigo-400"
                                      }`}
                                    >
                                      {tok.reading}
                                    </rt>
                                  )}
                                </ruby>
                              </button>
                            );
                          })}
                        </p>

                        <div className="flex shrink-0 flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={() => speakJapanese(sentenceToJapanese(sent), { rate: speed })}
                            className="rounded-lg bg-white p-2 text-indigo-600 shadow-2xs hover:bg-indigo-50 dark:bg-zinc-900 dark:text-indigo-400"
                            title="Dengar kalimat ini"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setVisibleTranslations((prev) => ({
                                ...prev,
                                [sent.id]: !prev[sent.id],
                              }))
                            }
                            className="rounded-lg bg-white p-2 text-zinc-500 shadow-2xs hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-400"
                            title="Lihat terjemahan kalimat ini"
                          >
                            {showTrans ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {showTrans && (
                        <p className="mt-2.5 border-t border-zinc-200/70 pt-2 text-xs leading-relaxed text-zinc-600 dark:border-zinc-700/70 dark:text-zinc-300">
                          🇮🇩 {sent.translation_id}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Mark Completed CTA */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-5 dark:border-zinc-800">
                <p className="text-xs text-zinc-500">
                  💡 Kata berwarna <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">hijau</span> sudah tersimpan di deck FSRS-mu.
                </p>
                <button
                  type="button"
                  onClick={handleMarkCompleted}
                  disabled={isArticleDone}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    isArticleDone
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isArticleDone ? "Artikel Selesai Dibaca ✓" : "Tandai Selesai (+30 XP)"}
                </button>
              </div>
            </article>

            {/* Comprehension Questions */}
            <section className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                Soal Pemahaman Bacaan ({article.questions.length})
              </h3>

              {article.questions.map((q, qIdx) => {
                const key = `${article.id}-${qIdx}`;
                const chosen = quizAnswers[key];
                const answered = chosen !== undefined;
                return (
                  <div
                    key={key}
                    className="space-y-3 rounded-2xl border border-zinc-100 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-800/40"
                  >
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => {
                        const isCorrect = oIdx === q.correct_index;
                        const isSelected = chosen === oIdx;
                        let style =
                          "border-zinc-200 bg-white hover:border-indigo-400 dark:border-zinc-700 dark:bg-zinc-900";
                        if (answered) {
                          if (isCorrect) {
                            style =
                              "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200";
                          } else if (isSelected) {
                            style =
                              "border-red-500 bg-red-50 text-red-900 dark:bg-red-950/50 dark:text-red-200";
                          } else {
                            style = "border-zinc-200 opacity-50 dark:border-zinc-800";
                          }
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={answered}
                            onClick={() => handleAnswerQuestion(qIdx, oIdx, q.correct_index)}
                            className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-left text-xs font-semibold transition ${style}`}
                          >
                            <span>{opt}</span>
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
                      <p className="rounded-xl bg-indigo-50 p-3 text-xs text-indigo-950 dark:bg-indigo-950/40 dark:text-indigo-200">
                        <strong>Pembahasan:</strong> {q.explanation_id}
                      </p>
                    )}
                  </div>
                );
              })}
            </section>
          </div>

          {/* Right: Sticky Click-to-Lookup Dictionary + Saved FSRS Bank (Desktop) */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="sticky top-20 space-y-5">
              {/* Instant Lookup Inspector */}
              <div className="rounded-3xl border border-indigo-200/80 bg-white p-5 shadow-xs dark:border-indigo-900/60 dark:bg-zinc-900">
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Kamus Instan (Klik Kata)
                </p>

                {!lookup ? (
                  <div className="py-8 text-center">
                    <BookOpen className="mx-auto h-9 w-9 text-zinc-300 dark:text-zinc-700" />
                    <p className="mt-3 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                      Klik kata bergaris bawah di artikel
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      Arti bahasa Indonesia, cara baca, audio, dan tombol simpan ke FSRS akan langsung muncul di sini.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            {lookup.token.jlpt || lookup.article.jlpt_level}
                          </span>
                          {lookup.token.pos && (
                            <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                              {lookup.token.pos}
                            </span>
                          )}
                        </div>
                        <p className="mt-2 font-jp text-3xl font-bold text-zinc-900 dark:text-white">
                          {lookup.token.surface}
                        </p>
                        {lookup.token.reading && (
                          <p className="font-jp text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                            {lookup.token.reading}
                            {showRomaji && lookup.token.romaji && (
                              <span className="ml-1.5 font-sans text-xs font-normal text-zinc-500">
                                ({lookup.token.romaji})
                              </span>
                            )}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          speakJapanese(lookup.token.reading || lookup.token.surface)
                        }
                        className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                        title="Putar audio kata"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="rounded-2xl bg-zinc-50 p-3.5 dark:bg-zinc-800/70">
                      <p className="text-[10px] font-bold uppercase text-zinc-400">
                        Arti Bahasa Indonesia
                      </p>
                      <p className="mt-1 text-base font-extrabold text-zinc-900 dark:text-white">
                        {lookup.token.meaning_id}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaveToFsrs(lookup)}
                      className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold transition ${
                        isTokenSaved(lookup.token.surface)
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : "bg-indigo-600 text-white hover:bg-indigo-700"
                      }`}
                    >
                      {isTokenSaved(lookup.token.surface) ? (
                        <>
                          <BookmarkCheck className="h-4 w-4" /> Tersimpan di Deck FSRS (Klik Hapus)
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-4 w-4" /> + Simpan ke Deck FSRS (+5 XP)
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Saved Dokkai Words List */}
              <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-zinc-900 dark:text-white">
                    Kata Tersimpan ke FSRS ({savedWords.length})
                  </p>
                  <Link
                    href="/"
                    className="text-[11px] font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Review di FSRS →
                  </Link>
                </div>

                {savedWords.length === 0 ? (
                  <p className="mt-3 text-xs text-zinc-400">
                    Belum ada kata yang disimpan dari bacaan. Klik kata di artikel lalu tekan &quot;+ Simpan ke Deck FSRS&quot;.
                  </p>
                ) : (
                  <div className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
                    {savedWords.map((w) => (
                      <div
                        key={w.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-zinc-50 px-3 py-2 text-xs dark:bg-zinc-800/60"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-jp font-bold text-zinc-900 dark:text-white">
                            {w.surface}{" "}
                            <span className="font-normal text-zinc-500">({w.reading})</span>
                          </p>
                          <p className="truncate text-[11px] text-zinc-500">{w.meaning_id}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateProgress((prev) => ({
                              ...prev,
                              savedDokkaiWords: (prev.savedDokkaiWords || []).filter(
                                (x) => x.id !== w.id
                              ),
                            }))
                          }
                          className="shrink-0 rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50"
                          title="Hapus dari FSRS"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Floating Bottom Lookup Sheet (< lg) so tapping a word shows popup immediately without scrolling down! */}
      {lookup && (
        <div className="fixed inset-x-3 bottom-20 z-40 rounded-3xl border border-indigo-200 bg-white/95 p-4 shadow-2xl backdrop-blur-md lg:hidden dark:border-indigo-800 dark:bg-zinc-900/95">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {lookup.token.jlpt || lookup.article.jlpt_level}
                </span>
                <span className="text-[11px] text-zinc-500">{lookup.token.pos}</span>
              </div>
              <p className="mt-1 font-jp text-2xl font-bold text-zinc-900 dark:text-white">
                {lookup.token.surface}{" "}
                <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  ({lookup.token.reading})
                </span>
              </p>
              <p className="text-sm font-bold text-zinc-700 dark:text-zinc-200">
                {lookup.token.meaning_id}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => speakJapanese(lookup.token.reading || lookup.token.surface)}
                className="rounded-xl bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"
              >
                <Volume2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setLookup(null)}
                className="rounded-xl p-2 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleSaveToFsrs(lookup)}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white ${
              isTokenSaved(lookup.token.surface) ? "bg-emerald-600" : "bg-indigo-600"
            }`}
          >
            {isTokenSaved(lookup.token.surface) ? (
              <>
                <BookmarkCheck className="h-4 w-4" /> Tersimpan di Deck FSRS
              </>
            ) : (
              <>
                <BookmarkPlus className="h-4 w-4" /> + Simpan ke Deck FSRS
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
