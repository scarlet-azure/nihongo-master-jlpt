"use client";

import Link from "next/link";
import { CheckCircle2, ExternalLink, Volume2 } from "lucide-react";
import { useApp } from "@/components/Providers";
import { speakJapanese } from "@/lib/speech";
import type { GrammarItem } from "@/types/jlpt";

export function GrammarModule({ items }: { items: GrammarItem[] }) {
  const { showFurigana, progress, toggleMastered } = useApp();

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500">
        Belum ada materi Tata Bahasa untuk level ini.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((g) => {
        const mastered = progress.masteredIds.includes(`grammar-${g.id}`);
        return (
          <div
            key={g.id}
            className={`rounded-2xl border p-6 transition ${
              mastered
                ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    {g.jlpt_level} Bunpou
                  </span>
                  <Link
                    href={`/bunpou/${g.jlpt_level.toLowerCase()}/${g.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Panduan Lengkap <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
                <h3 className="mt-2 font-jp text-2xl font-bold text-zinc-900 dark:text-white">
                  {g.pattern}
                </h3>
                <p className="mt-1 text-base font-bold text-indigo-700 dark:text-indigo-300">
                  {g.meaning_id}
                </p>
              </div>

              <button
                onClick={() => toggleMastered(`grammar-${g.id}`)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  mastered
                    ? "bg-emerald-600 text-white"
                    : "bg-zinc-100 text-zinc-600 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-zinc-800 dark:text-zinc-300"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {mastered ? "Sudah Dikuasai" : "Tandai Dikuasai"}
              </button>
            </div>

            <div className="mt-3 inline-block rounded-xl bg-indigo-50 px-3.5 py-2 font-jp text-xs font-semibold text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">
              Rumus: {g.formula}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {g.explanation_id}
            </p>

            <div className="mt-4 space-y-2.5">
              {g.examples_json.map((ex, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between gap-3 rounded-xl bg-zinc-50 p-3.5 dark:bg-zinc-800/70"
                >
                  <div>
                    <p className="font-jp text-sm font-semibold text-zinc-900 dark:text-white">
                      {ex.jp}
                    </p>
                    {showFurigana && (
                      <p className="mt-0.5 font-jp text-xs text-zinc-500">{ex.reading}</p>
                    )}
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{ex.id}</p>
                  </div>
                  <button
                    onClick={() => speakJapanese(ex.jp)}
                    className="shrink-0 rounded-xl bg-white p-2 text-indigo-600 shadow-xs hover:bg-indigo-50 dark:bg-zinc-900 dark:text-indigo-400"
                    title="Putar audio contoh"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
