"use client";

import type { LocalSrsCard, UserProgress } from "@/types/jlpt";

const STORAGE_KEY = "nihongomaster_progress_v2";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDefaultProgress(): UserProgress {
  return {
    masteredIds: [],
    streakDays: 1,
    lastActiveDate: todayIso(),
    xp: 0,
    dailyReviewed: 0,
    dailyGoal: 20,
    quizScores: [],
    choukaiScores: [],
    tryoutHistory: [],
    srsCards: {},
    savedDokkaiWords: [],
    completedDokkaiIds: [],
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === "undefined") return getDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as UserProgress;
    const today = todayIso();
    if (parsed.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      parsed.streakDays = parsed.lastActiveDate === yesterday ? (parsed.streakDays || 0) + 1 : 1;
      parsed.lastActiveDate = today;
      parsed.dailyReviewed = 0;
    }
    return { ...getDefaultProgress(), ...parsed };
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

/**
 * Client-side FSRS v4.5 scheduler mirror so SRS works offline & syncs with FastAPI when logged in.
 * Ratings: 1=Again, 2=Hard, 3=Good, 4=Easy
 */
export function scheduleLocalFsrs(
  existing: LocalSrsCard | undefined,
  item_type: "vocab" | "kanji" | "grammar" | "dokkai",
  item_id: number,
  rating: 1 | 2 | 3 | 4,
  customKey?: string
): { card: LocalSrsCard; intervalLabel: string } {
  const now = new Date();
  const key = customKey || `${item_type}-${item_id}`;
  const initS = { 1: 0.4, 2: 1.0, 3: 2.5, 4: 6.0 }[rating];
  const initD = { 1: 7.2, 2: 6.0, 3: 5.0, 4: 3.5 }[rating];

  let stability = existing?.stability ?? 0.4;
  let difficulty = existing?.difficulty ?? 5.0;
  let reps = existing?.reps ?? 0;
  let lapses = existing?.lapses ?? 0;
  let state: LocalSrsCard["state"] = existing?.state ?? "new";
  let intervalDays = 1;

  if (reps === 0 || state === "new") {
    stability = initS;
    difficulty = initD;
    reps = 1;
    lapses = rating === 1 ? 1 : 0;
    state = rating <= 2 ? "learning" : "review";
    intervalDays = rating === 1 ? 0.007 : rating === 2 ? 0.5 : stability;
  } else {
    const elapsedDays = existing?.last_review_at
      ? Math.max(0, (now.getTime() - new Date(existing.last_review_at).getTime()) / 86400000)
      : 0;
    const retrievability = Math.pow(1 + elapsedDays / (9 * Math.max(stability, 0.1)), -1);
    const deltaD = -0.7 * (rating - 3);
    difficulty = Math.max(1, Math.min(10, 0.9 * (difficulty + deltaD) + 0.5));

    if (rating === 1) {
      stability = Math.max(0.3, stability * 0.35);
      lapses += 1;
      state = "relearning";
      intervalDays = 0.007;
    } else {
      const hardPenalty = rating === 2 ? 0.8 : 1.0;
      const easyBonus = rating === 4 ? 1.35 : 1.0;
      const growth =
        1 +
        Math.exp(0.9) *
          (11 - difficulty) *
          Math.pow(Math.max(stability, 0.2), -0.15) *
          (Math.exp(0.6 * (1 - retrievability)) - 1) *
          hardPenalty *
          easyBonus;
      stability = Math.min(365, Math.max(stability + 0.5, stability * growth));
      state = "review";
      intervalDays = Math.max(1, Math.round(stability));
    }
    reps += 1;
  }

  const nextReview = new Date(now.getTime() + intervalDays * 86400000);
  const intervalLabel =
    intervalDays < 0.05
      ? "10 mnt"
      : intervalDays < 1
        ? "12 jam"
        : intervalDays >= 30
          ? `${(intervalDays / 30).toFixed(1)} bln`
          : `${Math.round(intervalDays)} hr`;

  return {
    card: {
      key,
      item_type,
      item_id,
      stability: Number(stability.toFixed(2)),
      difficulty: Number(difficulty.toFixed(2)),
      reps,
      lapses,
      state,
      last_review_at: now.toISOString(),
      next_review_at: nextReview.toISOString(),
    },
    intervalLabel,
  };
}

export function estimateRetrievability(card: LocalSrsCard | undefined): number {
  if (!card || !card.last_review_at || card.reps === 0) return 100;
  const elapsedDays = Math.max(
    0,
    (Date.now() - new Date(card.last_review_at).getTime()) / 86400000
  );
  const r = Math.pow(1 + elapsedDays / (9 * Math.max(card.stability, 0.1)), -1);
  return Math.round(r * 100);
}
