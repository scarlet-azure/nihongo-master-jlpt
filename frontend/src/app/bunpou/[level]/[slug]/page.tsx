import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SpeakButton } from "@/components/SpeakButton";
import { LOCAL_DATASET } from "@/lib/api";

export function generateStaticParams() {
  return LOCAL_DATASET.grammars.map((g) => ({
    level: g.jlpt_level.toLowerCase(),
    slug: g.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ level: string; slug: string }>;
}): Promise<Metadata> {
  const { level, slug } = await params;
  const item = LOCAL_DATASET.grammars.find(
    (g) => g.jlpt_level.toLowerCase() === level.toLowerCase() && g.slug === slug
  );
  if (!item) return { title: "Tata Bahasa Tidak Ditemukan | NihongoMaster" };
  return {
    title: `Tata Bahasa ${item.pattern} (JLPT ${item.jlpt_level}) | NihongoMaster`,
    description: `Pola kalimat ${item.pattern} (${item.meaning_id}). Rumus: ${item.formula}. Lengkap dengan penjelasan bahasa Indonesia dan contoh kalimat beraudio.`,
  };
}

export default async function GrammarDetailPage({
  params,
}: {
  params: Promise<{ level: string; slug: string }>;
}) {
  const { level, slug } = await params;
  const item = LOCAL_DATASET.grammars.find(
    (g) => g.jlpt_level.toLowerCase() === level.toLowerCase() && g.slug === slug
  );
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
          <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">
            Bunpou JLPT {item.jlpt_level}
          </span>
          <h1 className="mt-4 font-jp text-4xl font-bold text-zinc-900 dark:text-white">
            {item.pattern}
          </h1>
          <p className="mt-2 text-xl font-extrabold text-indigo-700 dark:text-indigo-300">
            {item.meaning_id}
          </p>

          <div className="mt-5 rounded-2xl bg-indigo-50 p-4 font-jp text-sm font-semibold text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200">
            Rumus Pembentukan: {item.formula}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {item.explanation_id}
          </p>

          <div className="mt-6 space-y-3">
            <h2 className="text-sm font-bold text-zinc-700 dark:text-zinc-300">
              Contoh Kalimat
            </h2>
            {item.examples_json.map((ex, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-800/70"
              >
                <div>
                  <p className="font-jp text-base font-bold text-zinc-900 dark:text-white">
                    {ex.jp}
                  </p>
                  <p className="mt-0.5 font-jp text-xs text-zinc-500">{ex.reading}</p>
                  <p className="mt-1.5 text-xs text-zinc-700 dark:text-zinc-300">{ex.id}</p>
                </div>
                <SpeakButton text={ex.jp} label="Audio" />
              </div>
            ))}
          </div>
        </article>
      </main>
    </div>
  );
}
