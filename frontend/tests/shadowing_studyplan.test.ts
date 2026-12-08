import assert from "node:assert/strict";
import { SHADOWING_DRILLS, evaluatePronunciation } from "../src/lib/pronunciation.ts";
import {
  calculateDaysLeft,
  generateStudyPlan,
  getUpcomingJlptDates,
} from "../src/lib/studyPlan.ts";

// 1. Shadowing Pronunciation Evaluator tests
assert.ok(SHADOWING_DRILLS.length >= 15, "Expected at least 15 shadowing drills");
const exactKanji = evaluatePronunciation(
  "このお弁当を温めてください",
  "このお弁当を温めてください。",
  "このおべんとうをあたためてください"
);
assert.equal(exactKanji.score, 100);
assert.equal(exactKanji.grade, "sempurna");

const exactKana = evaluatePronunciation(
  "このおべんとうをあたためてください",
  "このお弁当を温めてください。",
  "このおべんとうをあたためてください"
);
assert.equal(exactKana.score, 100);

const partial = evaluatePronunciation(
  "すみませんえきはどこ",
  "すみません、駅はどこですか。",
  "すみませんえきはどこですか"
);
assert.ok(partial.score >= 60 && partial.score < 90, `Unexpected partial score: ${partial.score}`);

const emptyRes = evaluatePronunciation("", "すみません。", "すみません");
assert.equal(emptyRes.score, 0);

// 2. Study Plan & JLPT Exam Countdown tests
const upcoming = getUpcomingJlptDates(new Date("2026-03-15T00:00:00"));
assert.equal(upcoming.length, 2);
assert.equal(upcoming[0].iso, "2026-07-05"); // First Sunday of July 2026
assert.equal(upcoming[1].iso, "2026-12-06"); // First Sunday of Dec 2026

const days = calculateDaysLeft("2026-07-05", new Date("2026-07-01T00:00:00"));
assert.equal(days, 4);

const plan = generateStudyPlan(
  { targetLevel: "N4", examDateIso: "2026-12-06", minutesPerDay: 45 },
  new Date("2026-03-15T00:00:00")
);
assert.equal(plan.dailyTasks.length, 4);
assert.equal(plan.roadmap.length, 4);
assert.ok(plan.totalPlannedHours > 150);

console.log(
  `ALL SHADOWING & STUDY PLAN TESTS PASSED! Verified ${SHADOWING_DRILLS.length} shadowing drills and official JLPT exam schedule logic.`
);
