import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  metadataBase: new URL("https://belajarjepang.id"),
  title: {
    default: "NihongoMaster JLPT (N5 – N1) | Belajar Bahasa Jepang Interaktif",
    template: "%s | belajarjepang.id",
  },
  description:
    "Platform belajar Bahasa Jepang JLPT N5 hingga N1 untuk pelajar Indonesia & calon pekerja Tokutei Ginou. Dilengkapi Hiragana/Katakana, Kosakata, Kanji Canvas, Bunpou, Choukai, FSRS, AI Sensei, dan Simulasi Tryout.",
  keywords: [
    "belajar bahasa jepang",
    "JLPT N5",
    "JLPT N4",
    "JLPT N3",
    "JLPT N2",
    "JLPT N1",
    "Tokutei Ginou",
    "tryout JLPT gratis",
    "hiragana katakana",
    "kanji bahasa jepang",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://belajarjepang.id",
    siteName: "NihongoMaster — belajarjepang.id",
    title: "NihongoMaster JLPT (N5 – N1) | Belajar Bahasa Jepang Interaktif",
    description:
      "Kuasai JLPT N5–N1 & Tokutei Ginou dengan Flashcard 3D, Kanji Canvas, FSRS Spaced Repetition, AI Sensei, dan Tryout skor 0–180.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NihongoMaster JLPT (N5 – N1) | belajarjepang.id",
    description:
      "Platform belajar Bahasa Jepang JLPT N5–N1, Tokutei Ginou, AI Sensei, dan Simulasi Tryout untuk pelajar Indonesia.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-indigo-600 selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
