from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Question, TryoutAttempt, User
from app.schemas import DynamicQuizItem, TryoutAttemptOut, TryoutSubmitRequest
from app.services.auth_service import get_optional_user
from app.services.quiz_generator import calculate_tryout_score, generate_dynamic_quiz

router = APIRouter(prefix="/quiz", tags=["Quiz & Tryout"])


@router.get("/dynamic", response_model=list[DynamicQuizItem])
async def get_dynamic_quiz(
    level: str = Query(default="N5", pattern="^N[1-5]$"),
    count: int = Query(default=10, ge=3, le=30),
    mode: str = Query(default="mixed", pattern="^(mixed|goi|kanji|bunpou|dokkai)$"),
    db: AsyncSession = Depends(get_db),
):
    return await generate_dynamic_quiz(db, level, count=count, mode=mode)


@router.get("/placement")
async def get_placement_test(db: AsyncSession = Depends(get_db)):
    """5-Minute JLPT Placement Test: 2 questions per level from N5 to N1 (10 questions total)."""
    items = []
    for lvl in ["N5", "N4", "N3", "N2", "N1"]:
        lvl_items = await generate_dynamic_quiz(db, lvl, count=2, mode="mixed")
        items.extend([item.model_dump() for item in lvl_items])
    return {"total": len(items), "time_limit_seconds": 300, "questions": items}


@router.get("/tryout/{level}")
async def get_tryout_exam(level: str, db: AsyncSession = Depends(get_db)):
    level = level.upper()
    goi_items = await generate_dynamic_quiz(db, level, count=5, mode="goi")
    bunpou_items = await generate_dynamic_quiz(db, level, count=5, mode="bunpou")
    choukai_res = await db.execute(
        select(Question).where(Question.jlpt_level == level, Question.category == "choukai").limit(3)
    )
    choukai_qs = list(choukai_res.scalars().all())
    dokkai_res = await db.execute(
        select(Question).where(Question.jlpt_level == level, Question.category == "dokkai").limit(2)
    )
    dokkai_qs = list(dokkai_res.scalars().all())

    sections = {
        "goi": [x.model_dump() for x in goi_items],
        "bunpou": [x.model_dump() for x in bunpou_items],
        "dokkai": [
            {
                "id": f"q-{q.id}",
                "jlpt_level": q.jlpt_level,
                "category": "dokkai",
                "prompt_text": q.prompt_text,
                "options": q.options_json,
                "correct_index": q.correct_index,
                "explanation_id": q.explanation_id,
            }
            for q in dokkai_qs
        ],
        "choukai": [
            {
                "id": f"q-{q.id}",
                "jlpt_level": q.jlpt_level,
                "category": "choukai",
                "prompt_text": q.prompt_text,
                "dialogue_json": q.dialogue_json,
                "options": q.options_json,
                "correct_index": q.correct_index,
                "explanation_id": q.explanation_id,
            }
            for q in choukai_qs
        ],
    }

    time_limits = {"N5": 1200, "N4": 1500, "N3": 1800, "N2": 2100, "N1": 2400}
    return {
        "jlpt_level": level,
        "time_limit_seconds": time_limits.get(level, 1500),
        "sections": sections,
    }


@router.post("/tryout/submit", response_model=TryoutAttemptOut)
async def submit_tryout(
    payload: TryoutSubmitRequest,
    user: User | None = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
):
    counts: dict[str, list[int]] = {
        "goi": [0, 0],
        "bunpou": [0, 0],
        "dokkai": [0, 0],
        "choukai": [0, 0],
    }
    for ans in payload.answers:
        cat = ans.get("category", "goi")
        if cat not in counts:
            cat = "bunpou"
        counts[cat][1] += 1
        if ans.get("is_correct"):
            counts[cat][0] += 1

    section_tuples = {k: (v[0], v[1]) for k, v in counts.items()}
    score_data = calculate_tryout_score(payload.jlpt_level, section_tuples)

    attempt = TryoutAttempt(
        user_id=user.id if user else None,
        jlpt_level=payload.jlpt_level,
        score_goi=score_data["score_goi"],
        score_bunpou=score_data["score_bunpou"],
        score_dokkai=score_data["score_dokkai"],
        score_choukai=score_data["score_choukai"],
        total_scaled_score=score_data["total_scaled_score"],
        passed=score_data["passed"],
        duration_seconds=payload.duration_seconds,
    )
    db.add(attempt)
    if user:
        user.xp += 50 if score_data["passed"] else 20
    await db.commit()
    await db.refresh(attempt)
    return attempt


@router.get("/tryout/history", response_model=list[TryoutAttemptOut])
async def get_tryout_history(
    user: User | None = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(TryoutAttempt).order_by(TryoutAttempt.created_at.desc()).limit(20)
    if user:
        stmt = stmt.where(TryoutAttempt.user_id == user.id)
    res = await db.execute(stmt)
    return list(res.scalars().all())
