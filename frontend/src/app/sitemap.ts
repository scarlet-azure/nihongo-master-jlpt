import type { MetadataRoute } from "next";
import { LOCAL_DATASET } from "@/lib/api";

export const dynamic = "force-static";

const SITE_URL = "https://belajarjepang.id";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/kana`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/katsuyou`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/dokkai`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/shadowing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/study-plan`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/leaderboard`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/tokutei`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/tryout`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/placement`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/ai-sensei`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/pricing`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  const vocabRoutes: MetadataRoute.Sitemap = LOCAL_DATASET.vocabularies.map((v) => ({
    url: `${SITE_URL}/kosakata/${v.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const kanjiRoutes: MetadataRoute.Sitemap = LOCAL_DATASET.kanjis.map((k) => ({
    url: `${SITE_URL}/kanji/${encodeURIComponent(k.character)}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const grammarRoutes: MetadataRoute.Sitemap = LOCAL_DATASET.grammars.map((g) => ({
    url: `${SITE_URL}/bunpou/${g.jlpt_level.toLowerCase()}/${g.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...vocabRoutes, ...kanjiRoutes, ...grammarRoutes];
}
