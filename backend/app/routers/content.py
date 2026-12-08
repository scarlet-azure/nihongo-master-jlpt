from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Grammar, Kanji, Question, Vocabulary
from app.schemas import GrammarOut, KanjiOut, QuestionOut, VocabOut

router = APIRouter(prefix="/content", tags=["Content"])


@router.get("/summary")
async def get_content_summary(db: AsyncSession = Depends(get_db)):
    levels = ["N5", "N4", "N3", "N2", "N1"]
    summary = {}
    for lvl in levels:
        v_count = await db.scalar(select(func.count(Vocabulary.id)).where(Vocabulary.jlpt_level == lvl))
        k_count = await db.scalar(select(func.count(Kanji.id)).where(Kanji.jlpt_level == lvl))
        g_count = await db.scalar(select(func.count(Grammar.id)).where(Grammar.jlpt_level == lvl))
        c_count = await db.scalar(
            select(func.count(Question.id)).where(Question.jlpt_level == lvl, Question.category == "choukai")
        )
        summary[lvl] = {
            "vocab": v_count or 0,
            "kanji": k_count or 0,
            "grammar": g_count or 0,
            "choukai": c_count or 0,
        }
    return summary


@router.get("/vocabularies", response_model=list[VocabOut])
async def list_vocabularies(
    level: str | None = Query(default=None, pattern="^N[1-5]$"),
    part_of_speech: str | None = None,
    q: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Vocabulary)
    if level:
        stmt = stmt.where(Vocabulary.jlpt_level == level)
    if part_of_speech and part_of_speech != "Semua":
        stmt = stmt.where(Vocabulary.part_of_speech == part_of_speech)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Vocabulary.word.ilike(like),
                Vocabulary.reading.ilike(like),
                Vocabulary.romaji.ilike(like),
                Vocabulary.meaning_id.ilike(like),
            )
        )
    stmt = stmt.order_by(Vocabulary.id.asc())
    res = await db.execute(stmt)
    return list(res.scalars().all())


@router.get("/vocabularies/{slug}", response_model=VocabOut)
async def get_vocabulary_by_slug(slug: str, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Vocabulary).where(Vocabulary.slug == slug))
    item = res.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Kosakata tidak ditemukan.")
    return item


@router.get("/kanjis", response_model=list[KanjiOut])
async def list_kanjis(
    level: str | None = Query(default=None, pattern="^N[1-5]$"),
    q: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Kanji)
    if level:
        stmt = stmt.where(Kanji.jlpt_level == level)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(Kanji.character.ilike(like), Kanji.meaning_id.ilike(like)))
    stmt = stmt.order_by(Kanji.id.asc())
    res = await db.execute(stmt)
    return list(res.scalars().all())


@router.get("/kanjis/{char}", response_model=KanjiOut)
async def get_kanji_by_char(char: str, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Kanji).where(Kanji.character == char))
    item = res.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Kanji tidak ditemukan.")
    return item


@router.get("/grammars", response_model=list[GrammarOut])
async def list_grammars(
    level: str | None = Query(default=None, pattern="^N[1-5]$"),
    q: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Grammar)
    if level:
        stmt = stmt.where(Grammar.jlpt_level == level)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                Grammar.pattern.ilike(like),
                Grammar.meaning_id.ilike(like),
                Grammar.explanation_id.ilike(like),
            )
        )
    stmt = stmt.order_by(Grammar.id.asc())
    res = await db.execute(stmt)
    return list(res.scalars().all())


@router.get("/grammars/{level}/{slug}", response_model=GrammarOut)
async def get_grammar_by_slug(level: str, slug: str, db: AsyncSession = Depends(get_db)):
    res = await db.execute(
        select(Grammar).where(Grammar.jlpt_level == level.upper(), Grammar.slug == slug)
    )
    item = res.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Tata bahasa tidak ditemukan.")
    return item


@router.get("/choukai", response_model=list[QuestionOut])
async def list_choukai(
    level: str | None = Query(default=None, pattern="^N[1-5]$"),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Question).where(Question.category == "choukai")
    if level:
        stmt = stmt.where(Question.jlpt_level == level)
    stmt = stmt.order_by(Question.id.asc())
    res = await db.execute(stmt)
    return list(res.scalars().all())


@router.get("/search")
async def global_search(q: str = Query(min_length=1), db: AsyncSession = Depends(get_db)):
    like = f"%{q.strip()}%"
    v_res = await db.execute(
        select(Vocabulary)
        .where(
            or_(
                Vocabulary.word.ilike(like),
                Vocabulary.reading.ilike(like),
                Vocabulary.romaji.ilike(like),
                Vocabulary.meaning_id.ilike(like),
            )
        )
        .limit(8)
    )
    k_res = await db.execute(
        select(Kanji).where(or_(Kanji.character.ilike(like), Kanji.meaning_id.ilike(like))).limit(8)
    )
    g_res = await db.execute(
        select(Grammar).where(or_(Grammar.pattern.ilike(like), Grammar.meaning_id.ilike(like))).limit(8)
    )
    return {
        "vocabularies": [VocabOut.model_validate(x) for x in v_res.scalars().all()],
        "kanjis": [KanjiOut.model_validate(x) for x in k_res.scalars().all()],
        "grammars": [GrammarOut.model_validate(x) for x in g_res.scalars().all()],
    }
