import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SpeakButton } from "@/components/SpeakButton";
import { LOCAL_DATASET } from "@/lib/api";

export function generateStaticParams() {
  return LOCAL_DATASET.vocabularies.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = LOCAL_DATASET.vocabularies.find((v) => v.slug === slug);
  if (!item) return { title: "Kosakata Tidak Ditemukan | NihongoMaster" };
  return {
    title: `Arti ${item.word} (${item.reading}) - Kosakata JLPT ${item.jlpt_level} | NihongoMaster`,
    description: `${item.word} (${item.romaji}) artinya "${item.meaning_id}". Pelajari contoh kalimat, cara baca, dan catatan penggunaan JLPT ${item.jlpt_level}.`,
  };
}

export default async function VocabDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = LOCAL_DATASET.vocabularies.find((v) => v.slug === slug);
  if (!item) notFound();

  const related = LOCAL_DATASET.vocabularies
    .filter((v) => v.jlpt_level === item.jlpt_level && v.slug !== item.slug)
    .slice(0, 4);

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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">
                JLPT {item.jlpt_level}
              </span>
              <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {item.part_of_speech}
              </span>
            </div>
            <SpeakButton text={item.word} label="Putar Pengucapan" />
          </div>

          <h1 className="mt-5 font-jp text-5xl font-bold text-zinc-900 dark:text-white">
            {item.word}
          </h1>
          <p className="mt-2 font-jp text-lg font-semibold text-indigo-600 dark:text-indigo-400">
            {item.reading} <span className="text-zinc-400">({item.romaji})</span>
          </p>

          <div className="mt-6 border-t border-zinc-100 pt-6 dark:border-zinc-800">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Arti Bahasa Indonesia
            </p>
            <p className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white">
              {item.meaning_id}
            </p>
          </div>

          <div className="mt-6 rounded-2xl bg-zinc-50 p-5 dark:bg-zinc-800/70">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Contoh Kalimat
                </p>
                <p className="mt-2 font-jp text-lg font-semibold text-zinc-900 dark:text-white">
                  {item.example_sentence_jp}
                </p>
                <p className="mt-1 font-jp text-xs text-zinc-500">
                  {item.example_sentence_reading}
                </p>
                <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
                  {item.example_sentence_id}
                </p>
              </div>
              <SpeakButton text={item.example_sentence_jp} label="Audio" />
            </div>
          </div>

          {item.nuance_note && (
            <div className="mt-5 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <strong>Catatan Nuansa &amp; Penggunaan:</strong> {item.nuance_note}
            </div>
          )}
        </article>

        <section>
          <h2 className="mb-3 text-sm font-bold text-zinc-700 dark:text-zinc-300">
            Kosakata JLPT {item.jlpt_level} Lainnya
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/kosakata/${r.slug}`}
                className="rounded-2xl border border-zinc-200 bg-white p-4 transition hover:border-indigo-400 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <p className="font-jp text-lg font-bold">{r.word}</p>
                <p className="text-xs text-zinc-500">
                  {r.reading} • {r.meaning_id}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
