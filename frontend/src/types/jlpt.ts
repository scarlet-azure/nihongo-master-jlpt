export type JlptLevel = "N5" | "N4" | "N3" | "N2" | "N1";

export const JLPT_LEVELS: JlptLevel[] = ["N5", "N4", "N3", "N2", "N1"];

export interface VocabItem {
  id: number;
  slug: string;
  jlpt_level: JlptLevel;
  word: string;
  reading: string;
  romaji: string;
  meaning_id: string;
  part_of_speech: string;
  audio_url?: string | null;
  example_sentence_jp: string;
  example_sentence_reading: string;
  example_sentence_id: string;
  nuance_note?: string | null;
}

export interface KanjiCompound {
  word: string;
  reading: string;
  meaning: string;
}

export interface KanjiItem {
  id: number;
  character: string;
  jlpt_level: JlptLevel;
  onyomi_json: string[];
  kunyomi_json: string[];
  meaning_id: string;
  stroke_count: number;
  radical?: string | null;
  mnemonic_id?: string | null;
  compounds_json: KanjiCompound[];
  svg_url?: string | null;
}

export interface GrammarExample {
  jp: string;
  reading: string;
  id: string;
}

export interface GrammarItem {
  id: number;
  slug: string;
  jlpt_level: JlptLevel;
  pattern: string;
  formula: string;
  meaning_id: string;
  explanation_id: string;
  examples_json: GrammarExample[];
}

export interface DialogueLine {
  speaker: string;
  pitch: number;
  jp: string;
  reading: string;
  id: string;
}

export interface QuestionItem {
  id: number;
  jlpt_level: JlptLevel;
  category: string;
  prompt_text: string;
  dialogue_json?: DialogueLine[] | null;
  audio_url?: string | null;
  options_json: string[];
  correct_index: number;
  explanation_id: string;
}

export interface DynamicQuizItem {
  id: string;
  jlpt_level: JlptLevel;
  category: string;
  prompt_text: string;
  sub_text?: string | null;
  dialogue_json?: DialogueLine[] | null;
  options: string[];
  correct_index: number;
  explanation_id: string;
}

export interface LocalSrsCard {
  key: string; // e.g. vocab-1 or dokkai-お弁当
  item_type: "vocab" | "kanji" | "grammar" | "dokkai";
  item_id: number;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  state: "new" | "learning" | "review" | "relearning";
  last_review_at: string | null;
  next_review_at: string;
}

export interface SavedDokkaiWord {
  id: string; // e.g. dokkai-お弁当
  surface: string;
  reading: string;
  romaji: string;
  meaning_id: string;
  pos: string;
  jlpt_level: JlptLevel;
  context_jp: string;
  context_id: string;
  article_title: string;
  saved_at: string;
}

export interface UserProgress {
  masteredIds: string[];
  streakDays: number;
  lastActiveDate: string;
  xp: number;
  dailyReviewed: number;
  dailyGoal: number;
  quizScores: number[];
  choukaiScores: number[];
  tryoutHistory: {
    id: string;
    jlpt_level: JlptLevel;
    score_goi: number;
    score_bunpou: number;
    score_dokkai: number;
    score_choukai: number;
    total_scaled_score: number;
    passed: boolean;
    duration_seconds: number;
    created_at: string;
  }[];
  srsCards: Record<string, LocalSrsCard>;
  savedDokkaiWords?: SavedDokkaiWord[];
  completedDokkaiIds?: string[];
}
