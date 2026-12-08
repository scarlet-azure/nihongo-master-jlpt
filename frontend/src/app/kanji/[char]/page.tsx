import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SpeakButton } from "@/components/SpeakButton";
import { LOCAL_DATASET } from "@/lib/api";

export function generateStaticParams() {
  return LOCAL_DATASET.kanjis.map((k) => ({ char: encodeURIComponent(k.character) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ char: string }>;
}): Promise<Metadata> {
  const { char } = await params;
  const decoded = decodeURIComponent(char);
  const item = LOCAL_DATASET.kanjis.find((k) => k.character === decoded);
  if (!item) return { title: "Kanji Tidak Ditemukan | NihongoMaster" };
  return {
    title: `Kanji ${item.character} (${item.meaning_id}) - JLPT ${item.jlpt_level} | NihongoMaster`,
    description: `Pelajari Kanji ${item.character}: arti "${item.meaning_id}", Onyomi, Kunyomi, ${item.stroke_count} goresan, mnemonik, dan contoh kata majemuk.`,
  };
}

export default async function KanjiDetailPage({
  params,
}: {
  params: Promise<{ char: string }>;
}) {
  const { char } = await params;
  const decoded = decodeURIComponent(char);
  const item = LOCAL_DATASET.kanjis.find((k) => k.character === decoded);
  if (!item) notFound();

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <Navbar />
      <main className="mx-auto max-w-3xl space-y-6 px-4 pt-8 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Dasbor Belajar
        </Link>

        <article className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex h-32 w-32 items-center justify-center rounded-3xl border-2 border-dashed border-red-200 bg-red-50/50 font-jp text-7xl font-bold text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
              {item.character}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-bold text-white">
                  JLPT {item.jlpt_level}
                </span>
                <span className="text-xs font-semibold text-zinc-500">
                  {item.stroke_count} goresan
                </span>
              </div>
              <h1 className="mt-2 text-3xl font-extrabold text-zinc-900 dark:text-white">
                {item.meaning_id}
              </h1>
              {item.radical && (
                <p className="mt-1 text-xs text-zinc-500">Radikal utama: {item.radical}</p>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-800/70">
              <p className="text-xs font-bold uppercase text-zinc-400">Onyomi (音読み)</p>
              <p className="mt-1 font-jp text-lg font-bold text-indigo-700 dark:text-indigo-300">
                {item.onyomi_json.join("、") || "—"}
              </p>
            </div>
            <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-800/70">
              <p className="text-xs font-bold uppercase text-zinc-400">Kunyomi (訓読み)</p>
              <p className="mt-1 font-jp text-lg font-bold text-red-600 dark:text-red-400">
                {item.kunyomi_json.join("、") || "—"}
              </p>
            </div>
          </div>

          {item.mnemonic_id && (
            <div className="mt-5 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-4 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <strong>Cara Mudah Mengingat:</strong> {item.mnemonic_id}
            </div>
          )}

          <div className="mt-6">
            <h2 className="mb-3 text-sm font-bold text-zinc-700 dark:text-zinc-300">
              Contoh Kata Majemuk (Jukugo)
            </h2>
            <div className="space-y-2.5">
              {item.compounds_json.map((c, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-2xl border border-zinc-100 p-4 dark:border-zinc-800"
                >
                  <div>
                    <p className="font-jp text-lg font-bold">
                      {c.word} <span className="text-xs font-normal text-zinc-500">({c.reading})</span>
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{c.meaning}</p>
                  </div>
                  <SpeakButton text={c.word} label="Audio" />
                </div>
              ))}
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
