import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "NihongoMaster JLPT (N5 – N1) | Platform Belajar Bahasa Jepang Interaktif",
  description:
    "Belajar Bahasa Jepang JLPT N5 hingga N1 untuk pelajar Indonesia. Dilengkapi Kosakata, Kanji Canvas, Bunpou, Choukai multi-pembicara, FSRS Spaced Repetition, dan Simulasi Tryout JLPT.",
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
