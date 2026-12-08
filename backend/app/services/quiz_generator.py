import random
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Kanji, Question, Vocabulary
from app.schemas import DynamicQuizItem

JLPT_PASSING_SCORES = {
    "N5": 80,
    "N4": 90,
    "N3": 95,
    "N2": 90,
    "N1": 100,
}


async def generate_dynamic_quiz(
    db: AsyncSession,
    jlpt_level: str,
    count: int = 10,
    mode: str = "mixed",
) -> list[DynamicQuizItem]:
    items: list[DynamicQuizItem] = []

    vocab_res = await db.execute(select(Vocabulary).where(Vocabulary.jlpt_level == jlpt_level))
    vocabs = list(vocab_res.scalars().all())

    kanji_res = await db.execute(select(Kanji).where(Kanji.jlpt_level == jlpt_level))
    kanjis = list(kanji_res.scalars().all())

    q_res = await db.execute(
        select(Question).where(
            Question.jlpt_level == jlpt_level,
            Question.category.in_(["bunpou", "dokkai", "goi", "susun_kalimat"]),
        )
    )
    curated_questions = list(q_res.scalars().all())

    # Include curated questions first when mode allows
    if mode in ("mixed", "bunpou", "dokkai") and curated_questions:
        selected_q = random.sample(curated_questions, min(len(curated_questions), max(3, count // 2)))
        for q in selected_q:
            items.append(
                DynamicQuizItem(
                    id=f"q-{q.id}",
                    jlpt_level=q.jlpt_level,
                    category=q.category,
                    prompt_text=q.prompt_text,
                    options=q.options_json,
                    correct_index=q.correct_index,
                    explanation_id=q.explanation_id,
                )
            )

    # Generate smart-distractor Vocab questions (Meaning & Reading)
    if mode in ("mixed", "goi") and len(vocabs) >= 4:
        shuffled_vocabs = random.sample(vocabs, min(len(vocabs), count))
        for idx, v in enumerate(shuffled_vocabs):
            if len(items) >= count:
                break
            same_pos = [x for x in vocabs if x.id != v.id and x.part_of_speech == v.part_of_speech]
            fallback = [x for x in vocabs if x.id != v.id]
            pool = same_pos if len(same_pos) >= 3 else fallback
            distractors = random.sample(pool, 3)

            if idx % 2 == 0:
                # Word -> Indonesian Meaning
                options = [v.meaning_id] + [d.meaning_id for d in distractors]
                random.shuffle(options)
                correct_idx = options.index(v.meaning_id)
                items.append(
                    DynamicQuizItem(
                        id=f"v-mean-{v.id}",
                        jlpt_level=v.jlpt_level,
                        category="goi",
                        prompt_text=f"Apa arti dari kosakata 「{v.word}」 ({v.reading})?",
                        sub_text=f"Contoh: {v.example_sentence_jp}",
                        options=options,
                        correct_index=correct_idx,
                        explanation_id=f"「{v.word}」 ({v.reading} / {v.romaji}) berarti '{v.meaning_id}'. Contoh: {v.example_sentence_jp} — {v.example_sentence_id}",
                    )
                )
            else:
                # Word -> Reading (Kana)
                options = [v.reading] + [d.reading for d in distractors]
                random.shuffle(options)
                correct_idx = options.index(v.reading)
                items.append(
                    DynamicQuizItem(
                        id=f"v-read-{v.id}",
                        jlpt_level=v.jlpt_level,
                        category="goi",
                        prompt_text=f"Bagaimana cara membaca 「{v.word}」?",
                        sub_text=f"Arti: {v.meaning_id}",
                        options=options,
                        correct_index=correct_idx,
                        explanation_id=f"「{v.word}」 dibaca 「{v.reading}」 ({v.romaji}), artinya '{v.meaning_id}'.",
                    )
                )

    # Generate Kanji questions if still needed
    if mode in ("mixed", "kanji") and len(kanjis) >= 4:
        for k in random.sample(kanjis, min(len(kanjis), count)):
            if len(items) >= count:
                break
            pool = [x for x in kanjis if x.id != k.id]
            distractors = random.sample(pool, 3)
            options = [k.meaning_id] + [d.meaning_id for d in distractors]
            random.shuffle(options)
            items.append(
                DynamicQuizItem(
                    id=f"k-mean-{k.id}",
                    jlpt_level=k.jlpt_level,
                    category="kanji",
                    prompt_text=f"Apa makna utama dari Kanji 「{k.character}」?",
                    sub_text=f"Onyomi: {', '.join(k.onyomi_json) or '-'} | Kunyomi: {', '.join(k.kunyomi_json) or '-'}",
                    options=options,
                    correct_index=options.index(k.meaning_id),
                    explanation_id=f"Kanji 「{k.character}」 ({k.stroke_count} goresan) bermakna '{k.meaning_id}'. {k.mnemonic_id or ''}",
                )
            )

    random.shuffle(items)
    return items[:count]


def calculate_tryout_score(jlpt_level: str, section_results: dict[str, tuple[int, int]]) -> dict:
    """
    Calculate JLPT scaled score (0-180):
    - Goi + Bunpou + Dokkai: up to 120 points (40 each or weighted)
    - Choukai: up to 60 points
    """
    def scale(correct: int, total: int, max_pts: int) -> int:
        if total <= 0:
            return 0
        return round((correct / total) * max_pts)

    score_goi = scale(*section_results.get("goi", (0, 0)), 40)
    score_bunpou = scale(*section_results.get("bunpou", (0, 0)), 40)
    score_dokkai = scale(*section_results.get("dokkai", (0, 0)), 40)
    score_choukai = scale(*section_results.get("choukai", (0, 0)), 60)

    total_scaled = score_goi + score_bunpou + score_dokkai + score_choukai
    passing_threshold = JLPT_PASSING_SCORES.get(jlpt_level, 90)
    passed = total_scaled >= passing_threshold

    return {
        "score_goi": score_goi,
        "score_bunpou": score_bunpou,
        "score_dokkai": score_dokkai,
        "score_choukai": score_choukai,
        "total_scaled_score": total_scaled,
        "passing_threshold": passing_threshold,
        "passed": passed,
    }
