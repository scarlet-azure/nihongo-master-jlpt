"use client";

import {
  Brain,
  CheckCircle2,
  RotateCw,
  Undo2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/components/Providers";
import { speakJapanese } from "@/lib/speech";
import { estimateRetrievability, scheduleLocalFsrs } from "@/lib/storage";
import type { GrammarItem, KanjiItem, LocalSrsCard, VocabItem } from "@/types/jlpt";

type DeckFilter = "all" | "vocab" | "kanji" | "grammar" | "dokkai";

interface UnifiedSrsItem {
  key: string;
  item_type: "vocab" | "kanji" | "grammar" | "dokkai";
  item_id: number;
  badge: string;
  front: string;
  speakText: string;
  reading: string;
  sub: string;
  meaning: string;
  exampleJp: string;
  exampleId: string;
  note?: string | null;
}

const RATING_META: { rating: 1 | 2 | 3 | 4; label: string; keyHint: string; color: string }[] = [
  { rating: 1, label: "Lagi", keyHint: "1", color: "bg-red-600 hover:bg-red-700" },
  { rating: 2, label: "Sulit", keyHint: "2", color: "bg-amber-600 hover:bg-amber-700" },
  { rating: 3, label: "Baik", keyHint: "3", color: "bg-indigo-600 hover:bg-indigo-700" },
  { rating: 4, label: "Mudah", keyHint: "4", color: "bg-emerald-600 hover:bg-emerald-700" },
];

export function FsrsModule({
  vocabs,
  kanjis,
  grammars,
}: {
  vocabs: VocabItem[];
  kanjis: KanjiItem[];
  grammars: GrammarItem[];
}) {
  const { showFurigana, showRomaji, progress, updateProgress } = useApp();
  const [deck, setDeck] = useState<DeckFilter>("all");
  const [revealed, setRevealed] = useState(false);
  const [autoAudio, setAutoAudio] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<{
    key: string;
    prevCard: LocalSrsCard | undefined;
  } | null>(null);

  const allItems: UnifiedSrsItem[] = useMemo(() => {
    const vItems: UnifiedSrsItem[] = vocabs.map((v) => ({
      key: `vocab-${v.id}`,
      item_type: "vocab",
      item_id: v.id,
      badge: v.part_of_speech,
      front: v.word,
      speakText: v.word,
      reading: v.reading,
      sub: v.romaji,
      meaning: v.meaning_id,
      exampleJp: v.example_sentence_jp,
      exampleId: v.example_sentence_id,
      note: v.nuance_note,
    }));

    const kItems: UnifiedSrsItem[] = kanjis.map((k) => ({
      key: `kanji-${k.id}`,
      item_type: "kanji",
      item_id: k.id,
      badge: `Kanji • ${k.stroke_count} goresan`,
      front: k.character,
      speakText: k.compounds_json[0]?.word || k.character,
      reading: [...k.onyomi_json, ...k.kunyomi_json].join("、"),
      sub: k.radical || "",
      meaning: k.meaning_id,
      exampleJp: k.compounds_json.map((c) => `${c.word} (${c.reading})`).join(" • "),
      exampleId: k.mnemonic_id || "",
    }));

    const gItems: UnifiedSrsItem[] = grammars.map((g) => ({
      key: `grammar-${g.id}`,
      item_type: "grammar",
      item_id: g.id,
      badge: "Tata Bahasa (Bunpou)",
      front: g.pattern,
      speakText: g.examples_json[0]?.jp || g.pattern,
      reading: g.formula,
      sub: g.jlpt_level,
      meaning: g.meaning_id,
      exampleJp: g.examples_json[0]?.jp || "",
      exampleId: g.examples_json[0]?.id || g.explanation_id,
      note: g.explanation_id,
    }));

    const dItems: UnifiedSrsItem[] = (progress.savedDokkaiWords || []).map((d, idx) => ({
      key: d.id,
      item_type: "dokkai",
      item_id: idx + 1,
      badge: `Dari Dokkai • ${d.jlpt_level}`,
      front: d.surface,
      speakText: d.reading || d.surface,
      reading: d.reading,
      sub: d.romaji,
      meaning: d.meaning_id,
      exampleJp: d.context_jp,
      exampleId: d.context_id,
      note: `Sumber bacaan: ${d.article_title}`,
    }));

    if (deck === "vocab") return vItems;
    if (deck === "kanji") return kItems;
    if (deck === "grammar") return gItems;
    if (deck === "dokkai") return dItems;
    return [...dItems, ...vItems, ...kItems, ...gItems];
  }, [vocabs, kanjis, grammars, progress.savedDokkaiWords, deck]);

  // Prioritize overdue review cards first, then learning/relearning, then new cards
  const { dueQueue, stats } = useMemo(() => {
    const now = Date.now();
    let newCount = 0;
    let learningCount = 0;
    let matureCount = 0;
    const due: { item: UnifiedSrsItem; priority: number }[] = [];

    for (const item of allItems) {
      const card = progress.srsCards[item.key];
      if (!card) {
        newCount++;
        due.push({ item, priority: 2 });
      } else {
        if (card.stability >= 7) matureCount++;
        else learningCount++;
        if (new Date(card.next_review_at).getTime() <= now) {
          due.push({ item, priority: card.state === "relearning" ? 0 : 1 });
        }
      }
    }
    due.sort((a, b) => a.priority - b.priority);
    return {
      dueQueue: due.map((x) => x.item),
      stats: {
        dueNow: due.length,
        newCount,
        learningCount,
        matureCount,
      },
    };
  }, [allItems, progress.srsCards]);

  const current = dueQueue[0];
  const currentCardState = current ? progress.srsCards[current.key] : undefined;
  const retentionPct = estimateRetrievability(currentCardState);

  // Live preview of next interval for each rating (1..4)
  const intervalPreviews = useMemo(() => {
    if (!current) return { 1: "10 mnt", 2: "12 jam", 3: "2 hr", 4: "6 hr" };
    return {
      1: scheduleLocalFsrs(currentCardState, current.item_type, current.item_id, 1, current.key).intervalLabel,
      2: scheduleLocalFsrs(currentCardState, current.item_type, current.item_id, 2, current.key).intervalLabel,
      3: scheduleLocalFsrs(currentCardState, current.item_type, current.item_id, 3, current.key).intervalLabel,
      4: scheduleLocalFsrs(currentCardState, current.item_type, current.item_id, 4, current.key).intervalLabel,
    };
  }, [current, currentCardState]);

  useEffect(() => {
    setRevealed(false);
    if (autoAudio && current) {
      speakJapanese(current.speakText);
    }
  }, [current?.key, autoAudio, current]);

  const handleRate = (rating: 1 | 2 | 3 | 4) => {
    if (!current) return;
    setUndoSnapshot({ key: current.key, prevCard: currentCardState });
    const { card, intervalLabel } = scheduleLocalFsrs(
      currentCardState,
      current.item_type,
      current.item_id,
      rating,
      current.key
    );
    updateProgress((prev) => ({
      ...prev,
      xp: prev.xp + (rating >= 3 ? 15 : 5),
      dailyReviewed: prev.dailyReviewed + 1,
      srsCards: { ...prev.srsCards, [card.key]: card },
    }));
    setLastFeedback(`「${current.front}」 dijadwalkan ulang dalam ${intervalLabel}.`);
    setRevealed(false);
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    updateProgress((prev) => {
      const nextCards = { ...prev.srsCards };
      if (undoSnapshot.prevCard) {
        nextCards[undoSnapshot.key] = undoSnapshot.prevCard;
      } else {
        delete nextCards[undoSnapshot.key];
      }
      return { ...prev, srsCards: nextCards };
    });
    setLastFeedback("Review terakhir dibatalkan (Undo).");
    setUndoSnapshot(null);
    setRevealed(false);
  };

  // Keyboard shortcuts: Space=reveal, 1-4=rate
  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space" && !revealed) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
        handleRate(Number(e.key) as 1 | 2 | 3 | 4);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, revealed, currentCardState]);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Deck Filter + Auto-Audio + Undo */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all" as const, label: "Semua Deck" },
            { id: "vocab" as const, label: "Kosakata" },
            { id: "kanji" as const, label: "Kanji" },
            { id: "grammar" as const, label: "Bunpou" },
            {
              id: "dokkai" as const,
              label: `Dari Dokkai (${(progress.savedDokkaiWords || []).length})`,
            },
          ].map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDeck(d.id);
                setRevealed(false);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                deck === d.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoAudio((v) => !v)}
            className={`flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
              autoAudio
                ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900"
            }`}
            title="Putar audio otomatis saat kartu muncul"
          >
            {autoAudio ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            Auto Audio
          </button>

          {undoSnapshot && (
            <button
              type="button"
              onClick={handleUndo}
              className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
            >
              <Undo2 className="h-3.5 w-3.5" /> Undo
            </button>
          )}
        </div>
      </div>

      {/* Deck Analytics Summary */}
      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="rounded-2xl border border-indigo-200/70 bg-indigo-50/70 p-2.5 dark:border-indigo-900/50 dark:bg-indigo-950/30">
          <p className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400">Due</p>
          <p className="text-lg font-black text-zinc-900 dark:text-white">{stats.dueNow}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-[10px] font-bold uppercase text-sky-600">Baru</p>
          <p className="text-lg font-black text-zinc-900 dark:text-white">{stats.newCount}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-[10px] font-bold uppercase text-amber-600">Belajar</p>
          <p className="text-lg font-black text-zinc-900 dark:text-white">{stats.learningCount}</p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-[10px] font-bold uppercase text-emerald-600">Matang</p>
          <p className="text-lg font-black text-zinc-900 dark:text-white">{stats.matureCount}</p>
        </div>
      </div>

      {lastFeedback && (
        <p className="text-center text-xs font-medium text-emerald-700 dark:text-emerald-400">
          ✓ {lastFeedback}
        </p>
      )}

      {!current ? (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-10 text-center dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h3 className="mt-4 text-xl font-extrabold text-zinc-900 dark:text-white">
            Semua Review FSRS Deck Ini Selesai!
          </h3>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Algoritma FSRS akan memunculkan kartu tepat sebelum kurva lupa turun di bawah 90%. Coba pindah deck lain atau kerjakan Simulasi Tryout!
          </p>
        </div>
      ) : (
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 text-center shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              <Brain className="h-3.5 w-3.5 text-indigo-600" />
              {current.badge}
            </span>
            <span className="text-zinc-500">
              {currentCardState
                ? `Retensi: ${retentionPct}% • Stabilitas: ${currentCardState.stability}h • D: ${currentCardState.difficulty}/10`
                : "Kartu Baru (FSRS v4.5)"}
            </span>
          </div>

          <p className="mt-7 font-jp text-4xl font-bold text-zinc-900 sm:text-5xl dark:text-white">
            {current.front}
          </p>

          <button
            type="button"
            onClick={() => speakJapanese(current.speakText)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
          >
            <Volume2 className="h-3.5 w-3.5" /> Putar Pengucapan
          </button>

          {!revealed ? (
            <div className="mt-8 space-y-2">
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 py-3.5 text-sm font-bold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900"
              >
                <RotateCw className="h-4 w-4" /> Tampilkan Jawaban
              </button>
              <p className="hidden text-[11px] text-zinc-400 sm:block">
                Tip: Tekan <kbd className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">Space</kbd> untuk membuka, lalu <kbd className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">1–4</kbd> untuk menilai
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-5 border-t border-zinc-100 pt-6 dark:border-zinc-800">
              <div>
                {showFurigana && current.reading && (
                  <p className="font-jp text-base font-bold text-indigo-600 sm:text-lg dark:text-indigo-400">
                    {current.reading}
                  </p>
                )}
                {showRomaji && current.sub && (
                  <p className="text-xs text-zinc-500">{current.sub}</p>
                )}
                <p className="mt-2 text-2xl font-extrabold text-zinc-900 dark:text-white">
                  {current.meaning}
                </p>
              </div>

              {(current.exampleJp || current.exampleId) && (
                <div className="rounded-2xl bg-zinc-50 p-4 text-left text-xs dark:bg-zinc-800/70">
                  {current.exampleJp && (
                    <p className="font-jp font-semibold text-zinc-800 dark:text-zinc-200">
                      {current.exampleJp}
                    </p>
                  )}
                  {current.exampleId && (
                    <p className="mt-1 text-zinc-600 dark:text-zinc-400">{current.exampleId}</p>
                  )}
                </div>
              )}

              <div>
                <p className="mb-2 text-xs font-semibold text-zinc-500">
                  Seberapa mudah kamu mengingat kartu ini?
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {RATING_META.map((r) => (
                    <button
                      key={r.rating}
                      type="button"
                      onClick={() => handleRate(r.rating)}
                      className={`flex flex-col items-center rounded-xl py-2.5 text-white transition ${r.color}`}
                    >
                      <span className="text-xs font-bold">{r.label}</span>
                      <span className="text-[10px] opacity-90">{intervalPreviews[r.rating]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
