import rawDataset from "@/data/jlptDataset.json";
import type {
  DynamicQuizItem,
  GrammarItem,
  JlptLevel,
  KanjiItem,
  QuestionItem,
  VocabItem,
} from "@/types/jlpt";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const LOCAL_DATASET = rawDataset as {
  vocabularies: VocabItem[];
  kanjis: KanjiItem[];
  grammars: GrammarItem[];
  questions: QuestionItem[];
};

async function fetchJson<T>(path: string, fallback: () => T): Promise<T> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`${API_BASE}${path}`, {
      signal: controller.signal,
      credentials: "include",
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch {
    return fallback();
  }
}

export async function getVocabularies(level: JlptLevel): Promise<VocabItem[]> {
  return fetchJson(`/content/vocabularies?level=${level}`, () =>
    LOCAL_DATASET.vocabularies.filter((v) => v.jlpt_level === level)
  );
}

export async function getKanjis(level: JlptLevel): Promise<KanjiItem[]> {
  return fetchJson(`/content/kanjis?level=${level}`, () =>
    LOCAL_DATASET.kanjis.filter((k) => k.jlpt_level === level)
  );
}

export async function getGrammars(level: JlptLevel): Promise<GrammarItem[]> {
  return fetchJson(`/content/grammars?level=${level}`, () =>
    LOCAL_DATASET.grammars.filter((g) => g.jlpt_level === level)
  );
}

export async function getChoukaiList(level: JlptLevel): Promise<QuestionItem[]> {
  return fetchJson(`/content/choukai?level=${level}`, () =>
    LOCAL_DATASET.questions.filter((q) => q.jlpt_level === level && q.category === "choukai")
  );
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildLocalDynamicQuiz(level: JlptLevel, count = 12): DynamicQuizItem[] {
  const items: DynamicQuizItem[] = [];
  const vocabs = LOCAL_DATASET.vocabularies.filter((v) => v.jlpt_level === level);
  const kanjis = LOCAL_DATASET.kanjis.filter((k) => k.jlpt_level === level);
  const curated = LOCAL_DATASET.questions.filter(
    (q) => q.jlpt_level === level && q.category !== "choukai"
  );

  for (const q of shuffle(curated)) {
    items.push({
      id: `q-${q.id}`,
      jlpt_level: q.jlpt_level,
      category: q.category,
      prompt_text: q.prompt_text,
      options: q.options_json,
      correct_index: q.correct_index,
      explanation_id: q.explanation_id,
    });
  }

  for (const [idx, v] of shuffle(vocabs).entries()) {
    if (items.length >= count + 6) break;
    const samePos = vocabs.filter((x) => x.id !== v.id && x.part_of_speech === v.part_of_speech);
    const pool = samePos.length >= 3 ? samePos : vocabs.filter((x) => x.id !== v.id);
    const distractors = shuffle(pool).slice(0, 3);
    if (distractors.length < 3) continue;

    if (idx % 3 === 0) {
      const options = shuffle([v.meaning_id, ...distractors.map((d) => d.meaning_id)]);
      items.push({
        id: `v-mean-${v.id}`,
        jlpt_level: v.jlpt_level,
        category: "goi",
        prompt_text: `Apa arti dari 「${v.word}」 (${v.reading})?`,
        sub_text: `Contoh: ${v.example_sentence_jp}`,
        options,
        correct_index: options.indexOf(v.meaning_id),
        explanation_id: `「${v.word}」 (${v.reading} / ${v.romaji}) berarti '${v.meaning_id}'. ${v.example_sentence_jp} — ${v.example_sentence_id}`,
      });
    } else if (idx % 3 === 1) {
      const options = shuffle([v.reading, ...distractors.map((d) => d.reading)]);
      items.push({
        id: `v-read-${v.id}`,
        jlpt_level: v.jlpt_level,
        category: "goi",
        prompt_text: `Bagaimana cara membaca 「${v.word}」?`,
        sub_text: `Arti: ${v.meaning_id}`,
        options,
        correct_index: options.indexOf(v.reading),
        explanation_id: `「${v.word}」 dibaca 「${v.reading}」 (${v.romaji}), artinya '${v.meaning_id}'.`,
      });
    } else {
      const options = shuffle([v.word, ...distractors.map((d) => d.word)]);
      items.push({
        id: `v-rev-${v.id}`,
        jlpt_level: v.jlpt_level,
        category: "goi",
        prompt_text: `Manakah kosakata/frasa Jepang untuk "${v.meaning_id}"?`,
        sub_text: `Konteks: ${v.example_sentence_id}`,
        options,
        correct_index: options.indexOf(v.word),
        explanation_id: `Ungkapan yang tepat adalah 「${v.word}」 (${v.reading}). Contoh: ${v.example_sentence_jp}`,
      });
    }
  }

  for (const k of shuffle(kanjis)) {
    const distractors = shuffle(kanjis.filter((x) => x.id !== k.id)).slice(0, 3);
    if (distractors.length < 3) continue;
    const options = shuffle([k.meaning_id, ...distractors.map((d) => d.meaning_id)]);
    items.push({
      id: `k-mean-${k.id}`,
      jlpt_level: k.jlpt_level,
      category: "goi",
      prompt_text: `Apa makna utama dari Kanji 「${k.character}」?`,
      sub_text: `Onyomi: ${k.onyomi_json.join("、") || "-"} • Kunyomi: ${k.kunyomi_json.join("、") || "-"}`,
      options,
      correct_index: options.indexOf(k.meaning_id),
      explanation_id: `Kanji 「${k.character}」 (${k.stroke_count} goresan) bermakna '${k.meaning_id}'. ${k.mnemonic_id || ""}`,
    });
  }

  return shuffle(items).slice(0, count);
}

export async function getDynamicQuiz(level: JlptLevel, count = 12): Promise<DynamicQuizItem[]> {
  return fetchJson(`/quiz/dynamic?level=${level}&count=${count}`, () =>
    buildLocalDynamicQuiz(level, count)
  );
}

export function buildLocalPlacementTest(): DynamicQuizItem[] {
  const levels: JlptLevel[] = ["N5", "N4", "N3", "N2", "N1"];
  const all: DynamicQuizItem[] = [];
  for (const lvl of levels) {
    all.push(...buildLocalDynamicQuiz(lvl, 2));
  }
  return all;
}

export function buildLocalTryout(level: JlptLevel, packSize: "mini" | "standard" | "full" = "standard"): DynamicQuizItem[] {
  const targetGoi = packSize === "mini" ? 6 : packSize === "standard" ? 10 : 16;
  const goi = buildLocalDynamicQuiz(level, targetGoi + 6)
    .filter((x) => x.category === "goi")
    .slice(0, targetGoi);

  const curated = LOCAL_DATASET.questions
    .filter((q) => q.jlpt_level === level)
    .map((q) => ({
      id: `q-${q.id}`,
      jlpt_level: q.jlpt_level,
      category: q.category,
      prompt_text: q.prompt_text,
      dialogue_json: q.dialogue_json,
      options: q.options_json,
      correct_index: q.correct_index,
      explanation_id: q.explanation_id,
    }));

  // For full pack, also add extra grammar/reading from adjacent levels for rigorous endurance
  const extraCross =
    packSize === "full"
      ? buildLocalDynamicQuiz(level, 10)
          .filter((x) => !goi.some((g) => g.id === x.id) && !curated.some((c) => c.id === x.id))
          .slice(0, 6)
      : [];

  return [...goi, ...curated, ...extraCross];
}

export function calculateJlptScaledScore(
  level: JlptLevel,
  answers: { category: string; is_correct: boolean }[]
) {
  const buckets: Record<string, [number, number]> = {
    goi: [0, 0],
    bunpou: [0, 0],
    dokkai: [0, 0],
    choukai: [0, 0],
  };
  for (const a of answers) {
    const key = a.category in buckets ? a.category : "bunpou";
    buckets[key][1] += 1;
    if (a.is_correct) buckets[key][0] += 1;
  }
  const scale = ([c, t]: [number, number], max: number) => (t > 0 ? Math.round((c / t) * max) : 0);
  const score_goi = scale(buckets.goi, 40);
  const score_bunpou = scale(buckets.bunpou, 40);
  const score_dokkai = scale(buckets.dokkai, 40);
  const score_choukai = scale(buckets.choukai, 60);
  const total_scaled_score = score_goi + score_bunpou + score_dokkai + score_choukai;
  const thresholds: Record<JlptLevel, number> = { N5: 80, N4: 90, N3: 95, N2: 90, N1: 100 };
  return {
    score_goi,
    score_bunpou,
    score_dokkai,
    score_choukai,
    total_scaled_score,
    passing_threshold: thresholds[level],
    passed: total_scaled_score >= thresholds[level],
  };
}
