import assert from "node:assert/strict";
import { DOKKAI_ARTICLES, sentenceToJapanese } from "../src/data/dokkaiArticles.ts";

assert.equal(DOKKAI_ARTICLES.length, 10, "Expected 10 curated Dokkai articles");

const levelCounts: Record<string, number> = { N5: 0, N4: 0, N3: 0, N2: 0, N1: 0 };
let totalClickableTokens = 0;

for (const art of DOKKAI_ARTICLES) {
  levelCounts[art.jlpt_level] = (levelCounts[art.jlpt_level] || 0) + 1;
  assert.ok(art.title_jp.length > 0 && art.title_id.length > 0, `Missing title in ${art.id}`);
  assert.ok(art.sentences.length >= 2, `Too few sentences in ${art.id}`);
  assert.ok(art.questions.length >= 1, `Missing comprehension questions in ${art.id}`);

  for (const s of art.sentences) {
    const jp = sentenceToJapanese(s);
    assert.ok(jp.length > 5, `Empty sentence in ${art.id}`);
    assert.ok(s.translation_id.length > 5, `Missing translation in ${art.id}`);
    for (const t of s.tokens) {
      assert.ok(t.surface.length > 0, `Empty token in ${art.id}`);
      if (t.clickable) {
        totalClickableTokens++;
        assert.ok(t.meaning_id && t.meaning_id.length > 0, `Missing meaning for ${t.surface} in ${art.id}`);
        assert.ok(t.reading && t.reading.length > 0, `Missing reading for ${t.surface} in ${art.id}`);
      }
    }
  }

  for (const q of art.questions) {
    assert.equal(q.options.length, 4, `Expected 4 options in ${art.id}`);
    assert.ok(q.correct_index >= 0 && q.correct_index < 4, `Invalid correct_index in ${art.id}`);
    assert.ok(q.explanation_id.length > 10, `Missing explanation in ${art.id}`);
  }
}

for (const lvl of ["N5", "N4", "N3", "N2", "N1"]) {
  assert.equal(levelCounts[lvl], 2, `Expected 2 articles for JLPT ${lvl}, got ${levelCounts[lvl]}`);
}

console.log(
  `ALL DOKKAI QA TESTS PASSED! Verified ${DOKKAI_ARTICLES.length} articles (N5-N1) and ${totalClickableTokens} clickable FSRS lookup tokens.`
);
