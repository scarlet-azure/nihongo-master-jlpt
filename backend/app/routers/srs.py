from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Grammar, Kanji, User, UserSrsCard, Vocabulary
from app.schemas import SrsCardOut, SrsReviewRequest
from app.services.auth_service import get_current_user
from app.services.fsrs_service import schedule_card

router = APIRouter(prefix="/srs", tags=["FSRS Spaced Repetition"])


@router.get("/queue")
async def get_due_queue(
    level: str = Query(default="N5", pattern="^N[1-5]$"),
    limit: int = Query(default=15, ge=1, le=50),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    now = datetime.now(timezone.utc)
    due_res = await db.execute(
        select(UserSrsCard)
        .where(UserSrsCard.user_id == user.id, UserSrsCard.next_review_at <= now)
        .order_by(UserSrsCard.next_review_at.asc())
        .limit(limit)
    )
    due_cards = list(due_res.scalars().all())

    # Hydrate due cards with actual vocab/kanji/grammar payload
    queue = []
    seen_vocab_ids = set()
    for card in due_cards:
        payload = None
        if card.item_type == "vocab":
            seen_vocab_ids.add(card.item_id)
            v = await db.get(Vocabulary, card.item_id)
            if v:
                payload = {
                    "front": v.word,
                    "reading": v.reading,
                    "romaji": v.romaji,
                    "back": v.meaning_id,
                    "example": v.example_sentence_jp,
                    "example_id": v.example_sentence_id,
                    "jlpt_level": v.jlpt_level,
                }
        elif card.item_type == "kanji":
            k = await db.get(Kanji, card.item_id)
            if k:
                payload = {
                    "front": k.character,
                    "reading": ", ".join(k.onyomi_json + k.kunyomi_json),
                    "romaji": f"{k.stroke_count} goresan",
                    "back": k.meaning_id,
                    "example": k.mnemonic_id or "",
                    "example_id": "",
                    "jlpt_level": k.jlpt_level,
                }
        elif card.item_type == "grammar":
            g = await db.get(Grammar, card.item_id)
            if g:
                payload = {
                    "front": g.pattern,
                    "reading": g.formula,
                    "romaji": g.jlpt_level,
                    "back": g.meaning_id,
                    "example": g.explanation_id,
                    "example_id": "",
                    "jlpt_level": g.jlpt_level,
                }

        if payload:
            queue.append(
                {
                    "card_id": card.id,
                    "item_type": card.item_type,
                    "item_id": card.item_id,
                    "state": card.state,
                    "stability": card.stability,
                    "difficulty": card.difficulty,
                    "reps": card.reps,
                    "payload": payload,
                }
            )

    # Top up with new vocab cards from requested level if queue < limit
    if len(queue) < limit:
        existing_vocab_res = await db.execute(
            select(UserSrsCard.item_id).where(
                UserSrsCard.user_id == user.id, UserSrsCard.item_type == "vocab"
            )
        )
        existing_ids = set(existing_vocab_res.scalars().all()) | seen_vocab_ids
        stmt = select(Vocabulary).where(Vocabulary.jlpt_level == level)
        if existing_ids:
            stmt = stmt.where(Vocabulary.id.not_in(existing_ids))
        stmt = stmt.limit(limit - len(queue))
        new_vocabs = list((await db.execute(stmt)).scalars().all())
        for v in new_vocabs:
            queue.append(
                {
                    "card_id": None,
                    "item_type": "vocab",
                    "item_id": v.id,
                    "state": "new",
                    "stability": 0.4,
                    "difficulty": 5.0,
                    "reps": 0,
                    "payload": {
                        "front": v.word,
                        "reading": v.reading,
                        "romaji": v.romaji,
                        "back": v.meaning_id,
                        "example": v.example_sentence_jp,
                        "example_id": v.example_sentence_id,
                        "jlpt_level": v.jlpt_level,
                    },
                }
            )

    return {"due_count": len(due_cards), "queue": queue}


@router.post("/review", response_model=SrsCardOut)
async def submit_review(
    payload: SrsReviewRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    now = datetime.now(timezone.utc)
    res = await db.execute(
        select(UserSrsCard).where(
            UserSrsCard.user_id == user.id,
            UserSrsCard.item_type == payload.item_type,
            UserSrsCard.item_id == payload.item_id,
        )
    )
    card = res.scalar_one_or_none()
    if not card:
        card = UserSrsCard(
            user_id=user.id,
            item_type=payload.item_type,
            item_id=payload.item_id,
        )
        db.add(card)

    result = schedule_card(
        stability=card.stability,
        difficulty=card.difficulty,
        reps=card.reps,
        lapses=card.lapses,
        state=card.state,
        last_review_at=card.last_review_at,
        rating=payload.rating,
        now=now,
    )
    card.stability = result.stability
    card.difficulty = result.difficulty
    card.reps = result.reps
    card.lapses = result.lapses
    card.state = result.state
    card.last_review_at = now
    card.next_review_at = result.next_review_at

    user.xp += 10 if payload.rating >= 3 else 5
    await db.commit()
    await db.refresh(card)
    return card


@router.get("/stats")
async def get_srs_stats(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    now = datetime.now(timezone.utc)
    total = await db.scalar(select(func.count(UserSrsCard.id)).where(UserSrsCard.user_id == user.id))
    due = await db.scalar(
        select(func.count(UserSrsCard.id)).where(
            UserSrsCard.user_id == user.id, UserSrsCard.next_review_at <= now
        )
    )
    mastered = await db.scalar(
        select(func.count(UserSrsCard.id)).where(
            UserSrsCard.user_id == user.id, UserSrsCard.stability >= 10.0
        )
    )
    return {
        "total_studied": total or 0,
        "due_now": due or 0,
        "mastered": mastered or 0,
        "xp": user.xp,
        "streak_days": user.streak_days,
    }
