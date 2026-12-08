import assert from "node:assert/strict";
import {
  CONJUGATION_FORMS,
  KATSUYOU_WORDS,
  conjugateWord,
  generateSmartDistractors,
  isTypedAnswerCorrect,
} from "../src/lib/katsuyou.ts";

function findWord(id: string) {
  const w = KATSUYOU_WORDS.find((x) => x.id === id);
  assert.ok(w, `Word ${id} not found`);
  return w;
}

// 1. Godan special exceptions
assert.equal(conjugateWord(findWord("v-iku"), "te").kanji, "行って");
assert.equal(conjugateWord(findWord("v-iku"), "ta").kanji, "行った");
assert.equal(conjugateWord(findWord("v-iku"), "nai").kanji, "行かない");
assert.equal(conjugateWord(findWord("v-aru"), "nai").kanji, "ない");
assert.equal(conjugateWord(findWord("v-kau"), "nai").kanji, "買わない");
assert.equal(conjugateWord(findWord("v-kau"), "te").kanji, "買って");

// 2. All Godan endings (む・ぶ・ぬ・く・ぐ・す・つ・る)
assert.equal(conjugateWord(findWord("v-nomu"), "te").kanji, "飲んで");
assert.equal(conjugateWord(findWord("v-nomu"), "potential").kanji, "飲める");
assert.equal(conjugateWord(findWord("v-nomu"), "volitional").kanji, "飲もう");
assert.equal(conjugateWord(findWord("v-asobu"), "ta").kanji, "遊んだ");
assert.equal(conjugateWord(findWord("v-shinu"), "te").kanji, "死んで");
assert.equal(conjugateWord(findWord("v-kaku"), "te").kanji, "書いて");
assert.equal(conjugateWord(findWord("v-oyogu"), "te").kanji, "泳いで");
assert.equal(conjugateWord(findWord("v-hanasu"), "te").kanji, "話して");
assert.equal(conjugateWord(findWord("v-matsu"), "te").kanji, "待って");
assert.equal(conjugateWord(findWord("v-kaeru"), "te").kanji, "帰って"); // Ichidan-looking Godan trap!
assert.equal(conjugateWord(findWord("v-kaeru"), "nai").kanji, "帰らない");

// 3. Ichidan (Group 2)
assert.equal(conjugateWord(findWord("v-taberu"), "masu").kanji, "食べます");
assert.equal(conjugateWord(findWord("v-taberu"), "te").kanji, "食べて");
assert.equal(conjugateWord(findWord("v-taberu"), "nai").kanji, "食べない");
assert.equal(conjugateWord(findWord("v-taberu"), "potential").kanji, "食べられる");
assert.equal(conjugateWord(findWord("v-taberu"), "causative").kanji, "食べさせる");

// 4. Irregular (する & 来る)
assert.equal(conjugateWord(findWord("v-benkyousuru"), "te").kanji, "勉強して");
assert.equal(conjugateWord(findWord("v-benkyousuru"), "potential").kanji, "勉強できる");
assert.equal(conjugateWord(findWord("v-kuru"), "masu").reading, "きます");
assert.equal(conjugateWord(findWord("v-kuru"), "nai").reading, "こない");
assert.equal(conjugateWord(findWord("v-kuru"), "potential").reading, "こられる");
assert.equal(conjugateWord(findWord("v-kuru"), "conditional").reading, "くれば");

// 5. Adjectives (i-adj, いい exception, na-adj including きれい trap)
assert.equal(conjugateWord(findWord("a-ii"), "adj_neg").kanji, "よくない");
assert.equal(conjugateWord(findWord("a-ii"), "adj_past").kanji, "よかった");
assert.equal(conjugateWord(findWord("a-ii"), "adj_te").kanji, "よくて");
assert.equal(conjugateWord(findWord("a-takai"), "adj_past_neg").kanji, "高くなかった");
assert.equal(conjugateWord(findWord("a-kirei"), "adj_neg").kanji, "きれいじゃない");
assert.equal(conjugateWord(findWord("a-shizuka"), "adj_te").kanji, "静かで");

// 6. Typing matcher (Kanji, Hiragana, Romaji & Hepburn/Kunrei variants)
const nonde = conjugateWord(findWord("v-nomu"), "te");
assert.equal(isTypedAnswerCorrect("飲んで", nonde), true);
assert.equal(isTypedAnswerCorrect("のんで", nonde), true);
assert.equal(isTypedAnswerCorrect("nonde", nonde), true);
assert.equal(isTypedAnswerCorrect("noite", nonde), false);

const hanashite = conjugateWord(findWord("v-hanasu"), "te");
assert.equal(isTypedAnswerCorrect("hanashite", hanashite), true);
assert.equal(isTypedAnswerCorrect("hanasite", hanashite), true);

// 7. Exhaustive check: EVERY word x EVERY valid form produces 3 unique distractors (4 distinct options!)
let totalChecked = 0;
for (const word of KATSUYOU_WORDS) {
  const isAdj = word.group === "i_adj" || word.group === "na_adj";
  const forms = CONJUGATION_FORMS.filter((f) => f.category === (isAdj ? "adj" : "verb"));
  for (const f of forms) {
    const correct = conjugateWord(word, f.id);
    assert.ok(correct.kanji.length > 0 && correct.reading.length > 0 && correct.romaji.length > 0);
    const distractors = generateSmartDistractors(word, f.id, correct);
    assert.equal(
      distractors.length,
      3,
      `Expected 3 distractors for ${word.word} (${f.id}), got ${distractors.length}`
    );
    const uniqueKanjis = new Set([correct.kanji, ...distractors.map((d) => d.kanji)]);
    assert.equal(
      uniqueKanjis.size,
      4,
      `Duplicate kanji option for ${word.word} (${f.id}): ${Array.from(uniqueKanjis).join(", ")}`
    );
    totalChecked++;
  }
}

console.log(`ALL KATSUYOU LINGUISTIC TESTS PASSED! Verified ${totalChecked} word×form combinations.`);
