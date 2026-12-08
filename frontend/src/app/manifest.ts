import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NihongoMaster JLPT (N5 – N1) | belajarjepang.id",
    short_name: "NihongoMaster",
    description:
      "Aplikasi belajar Bahasa Jepang JLPT N5–N1, Hiragana/Katakana, Tokutei Ginou, FSRS, AI Sensei, dan Tryout JLPT.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f5",
    theme_color: "#312e81",
    lang: "id",
  };
}
