"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  List,
  RotateCw,
  Volume2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/components/Providers";
import { speakJapanese } from "@/lib/speech";
import type { VocabItem } from "@/types/jlpt";

const CATEGORIES = ["Semua", "Frasa Harian", "Kata Benda", "Kata Kerja", "Kata Sifat", "Ungkapan"];

export function VocabModule({ items }: { items: VocabItem[] }) {
  const { showFurigana, showRomaji, progress, toggleMastered } = useApp();
  const [category, setCategory] = useState("Semua");
  const [viewMode, setViewMode] = useState<"list" | "flashcard">("list");
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const filtered = useMemo(() => {
    if (category === "Semua") return items;
    return items.filter((v) => v.part_of_speech === category);
  }, [items, category]);

  // QA Edge-case fix: reset cardIndex when switching JLPT level so index never goes out of bounds
  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [items]);

  // Desktop UX: keyboard navigation in Flashcard 3D mode (Space=flip, Left/Right=prev/next)
  useEffect(() => {
    if (viewMode !== "flashcard" || filtered.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        setCardIndex((prev) => (prev + 1) % filtered.length);
        setFlipped(false);
      } else if (e.key === "ArrowLeft") {
        setCardIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
        setFlipped(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewMode, filtered.length]);

  const currentCard = filtered[cardIndex] || filtered[0];

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setCardIndex(0);
    setFlipped(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
          <button
            onClick={() => setViewMode("list")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === "list"
                ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                : "text-zinc-500"
            }`}
          >
            <List className="h-3.5 w-3.5" /> Daftar
          </button>
          <button
            onClick={() => {
              setViewMode("flashcard");
              setFlipped(false);
            }}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === "flashcard"
                ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                : "text-zinc-500"
            }`}
          >
            <Layers className="h-3.5 w-3.5" /> Flashcard 3D
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          Tidak ada kosakata untuk kategori ini di level ini.
        </div>
      ) : viewMode === "list" ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((v) => {
            const mastered = progress.masteredIds.includes(`vocab-${v.id}`);
            return (
              <div
                key={v.id}
                className={`group rounded-2xl border p-5 transition ${
                  mastered
                    ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                    : "border-zinc-200/80 bg-white hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {v.part_of_speech}
                      </span>
                      <Link
                        href={`/kosakata/${v.slug}`}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 opacity-80 hover:underline dark:text-indigo-400"
                      >
                        Detail SEO <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                    <h3 className="mt-2 font-jp text-2xl font-bold text-zinc-900 dark:text-white">
                      {v.word}
                    </h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                      {showFurigana && (
                        <span className="font-jp font-medium text-indigo-600 dark:text-indigo-400">
                          {v.reading}
                        </span>
                      )}
                      {showRomaji && (
                        <span className="text-zinc-500 dark:text-zinc-400">• {v.romaji}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => speakJapanese(v.word)}
                      className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 transition hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                      title="Putar audio"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => toggleMastered(`vocab-${v.id}`)}
                      className={`rounded-xl p-2.5 transition ${
                        mastered
                          ? "bg-emerald-600 text-white"
                          : "bg-zinc-100 text-zinc-400 hover:text-emerald-600 dark:bg-zinc-800"
                      }`}
                      title={mastered ? "Sudah dikuasai" : "Tandai dikuasai"}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-base font-bold text-zinc-800 dark:text-zinc-100">
                  {v.meaning_id}
                </p>

                <div className="mt-3 rounded-xl bg-zinc-50 p-3 text-xs dark:bg-zinc-800/70">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-jp font-medium text-zinc-800 dark:text-zinc-200">
                        {v.example_sentence_jp}
                      </p>
                      {showFurigana && (
                        <p className="mt-0.5 font-jp text-[11px] text-zinc-500">
                          {v.example_sentence_reading}
                        </p>
                      )}
                      <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                        {v.example_sentence_id}
                      </p>
                    </div>
                    <button
                      onClick={() => speakJapanese(v.example_sentence_jp)}
                      className="shrink-0 rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                      title="Dengar contoh kalimat"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {v.nuance_note && (
                  <p className="mt-2.5 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                    💡 {v.nuance_note}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Flashcard 3D View */
        <div className="mx-auto max-w-xl space-y-5">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>
              Kartu {cardIndex + 1} dari {filtered.length}
            </span>
            <span className="flex items-center gap-1">
              <RotateCw className="h-3.5 w-3.5" /> Klik kartu untuk membalik
            </span>
          </div>

          <div
            onClick={() => setFlipped(!flipped)}
            className="perspective-1000 h-80 cursor-pointer select-none"
          >
            <div
              className={`preserve-3d relative h-full w-full transition-transform duration-500 ${
                flipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Front */}
              <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {currentCard.jlpt_level} • {currentCard.part_of_speech}
                </span>
                <p className="mt-6 font-jp text-5xl font-bold text-zinc-900 dark:text-white">
                  {currentCard.word}
                </p>
                {showFurigana && (
                  <p className="mt-3 font-jp text-lg text-indigo-600 dark:text-indigo-400">
                    {currentCard.reading}
                  </p>
                )}
                {showRomaji && (
                  <p className="mt-1 text-sm text-zinc-500">{currentCard.romaji}</p>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speakJapanese(currentCard.word);
                  }}
                  className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Dengarkan
                </button>
              </div>

              {/* Back */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-600 to-slate-900 p-8 text-center text-white shadow-lg">
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">
                  Arti Bahasa Indonesia
                </p>
                <p className="mt-2 text-3xl font-extrabold">{currentCard.meaning_id}</p>
                <div className="mt-5 w-full rounded-2xl bg-white/10 p-4 text-left text-xs backdrop-blur-xs">
                  <p className="font-jp text-sm font-semibold">{currentCard.example_sentence_jp}</p>
                  <p className="mt-1 text-indigo-100">{currentCard.example_sentence_id}</p>
                </div>
                {currentCard.nuance_note && (
                  <p className="mt-3 text-xs text-indigo-200">{currentCard.nuance_note}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => {
                setCardIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
                setFlipped(false);
              }}
              className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <ChevronLeft className="h-4 w-4" /> Sebelumnya
            </button>

            <button
              onClick={() => toggleMastered(`vocab-${currentCard.id}`)}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                progress.masteredIds.includes(`vocab-${currentCard.id}`)
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-100 text-zinc-700 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-zinc-800 dark:text-zinc-200"
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {progress.masteredIds.includes(`vocab-${currentCard.id}`)
                ? "Sudah Dikuasai"
                : "Tandai Hafal"}
            </button>

            <button
              onClick={() => {
                setCardIndex((prev) => (prev + 1) % filtered.length);
                setFlipped(false);
              }}
              className="flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Berikutnya <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
