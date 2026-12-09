from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import TryoutAttempt, User
from app.services.auth_service import get_optional_user

router = APIRouter(prefix="/leaderboard", tags=["Leaderboard XP"])


def get_league_info(xp: int) -> dict[str, str]:
    if xp >= 1500:
        return {"id": "shogun", "name": "Shogun", "jp": "将軍"}
    if xp >= 800:
        return {"id": "daimyo", "name": "Daimyo", "jp": "大名"}
    if xp >= 300:
        return {"id": "samurai", "name": "Samurai", "jp": "侍"}
    return {"id": "sakura", "name": "Sakura", "jp": "桜"}


def format_public_name(full_name: str) -> str:
    """Privacy-safe public display name (no emails, shortens long names nicely)."""
    cleaned = full_name.strip()
    parts = cleaned.split()
    if len(parts) <= 1:
        return cleaned[:24]
    return f"{parts[0]} {parts[1][0]}."


@router.get("")
async def get_leaderboard(
    scope: str = Query(default="all", pattern="^(all|lpk)$"),
    level: str = Query(default="ALL", pattern="^(ALL|N[1-5])$"),
    limit: int = Query(default=30, ge=5, le=100),
    current_user: User | None = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(User).where(User.role.notin_(["lpk_admin", "admin"]))
    if scope == "lpk":
        stmt = stmt.where(User.role == "lpk_student")
    if level != "ALL":
        stmt = stmt.where(User.target_level == level)

    stmt = stmt.order_by(User.xp.desc(), User.streak_days.desc(), User.id.asc()).limit(limit)
    users = list((await db.execute(stmt)).scalars().all())

    entries = []
    my_rank = None
    for idx, u in enumerate(users, start=1):
        best_score = await db.scalar(
            select(func.max(TryoutAttempt.total_scaled_score)).where(TryoutAttempt.user_id == u.id)
        )
        is_me = bool(current_user and current_user.id == u.id)
        if is_me:
            my_rank = idx
        entries.append(
            {
                "rank": idx,
                "id": u.id,
                "display_name": u.name if is_me else format_public_name(u.name),
                "target_level": u.target_level,
                "role": u.role,
                "xp": u.xp,
                "streak_days": u.streak_days,
                "best_tryout": best_score or 0,
                "league": get_league_info(u.xp),
                "is_me": is_me,
            }
        )

    return {
        "scope": scope,
        "level": level,
        "total": len(entries),
        "my_rank": my_rank,
        "entries": entries,
    }
