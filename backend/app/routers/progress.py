from datetime import date
from typing import Any

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import User, UserProgressSnapshot
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/progress", tags=["Cloud Sync"])


class ProgressSyncPayload(BaseModel):
    masteredIds: list[str] = []
    streakDays: int = 1
    lastActiveDate: str = ""
    xp: int = 0
    dailyReviewed: int = 0
    dailyGoal: int = 20
    quizScores: list[int] = []
    choukaiScores: list[int] = []
    tryoutHistory: list[dict[str, Any]] = []
    srsCards: dict[str, Any] = {}


@router.get("/sync")
async def get_cloud_progress(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(UserProgressSnapshot).where(UserProgressSnapshot.user_id == user.id)
    )
    snap = res.scalar_one_or_none()
    if not snap:
        return {
            "synced": False,
            "progress": {
                "masteredIds": [],
                "streakDays": user.streak_days,
                "lastActiveDate": user.last_active_date or date.today().isoformat(),
                "xp": user.xp,
                "dailyReviewed": 0,
                "dailyGoal": 20,
                "quizScores": [],
                "choukaiScores": [],
                "tryoutHistory": [],
                "srsCards": {},
            },
        }
    return {
        "synced": True,
        "updated_at": snap.updated_at.isoformat(),
        "progress": {
            "masteredIds": snap.mastered_ids_json,
            "streakDays": max(user.streak_days, 1),
            "lastActiveDate": user.last_active_date or date.today().isoformat(),
            "xp": user.xp,
            "dailyReviewed": snap.daily_reviewed,
            "dailyGoal": snap.daily_goal,
            "quizScores": snap.quiz_scores_json,
            "choukaiScores": snap.choukai_scores_json,
            "tryoutHistory": snap.tryout_history_json,
            "srsCards": snap.srs_cards_json,
        },
    }


@router.post("/sync")
async def save_cloud_progress(
    payload: ProgressSyncPayload,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(UserProgressSnapshot).where(UserProgressSnapshot.user_id == user.id)
    )
    snap = res.scalar_one_or_none()
    if not snap:
        snap = UserProgressSnapshot(user_id=user.id)
        db.add(snap)

    # Merge mastered IDs (union) and keep higher XP/streak
    merged_mastered = sorted(set(snap.mastered_ids_json or []) | set(payload.masteredIds))
    snap.mastered_ids_json = merged_mastered
    snap.quiz_scores_json = payload.quizScores[-20:]
    snap.choukai_scores_json = payload.choukaiScores[-20:]
    snap.daily_reviewed = max(snap.daily_reviewed or 0, payload.dailyReviewed)
    snap.daily_goal = payload.dailyGoal
    snap.srs_cards_json = {**(snap.srs_cards_json or {}), **payload.srsCards}
    snap.tryout_history_json = payload.tryoutHistory[:20]

    user.xp = max(user.xp, payload.xp)
    user.streak_days = max(user.streak_days, payload.streakDays)
    user.last_active_date = payload.lastActiveDate or date.today().isoformat()

    await db.commit()
    await db.refresh(snap)
    return {
        "status": "synced",
        "updated_at": snap.updated_at.isoformat(),
        "mastered_count": len(merged_mastered),
        "xp": user.xp,
        "streak_days": user.streak_days,
    }
