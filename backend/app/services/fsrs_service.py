"""
FSRS (Free Spaced Repetition Scheduler) v4.5 core scheduler.
Ratings: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy.
"""

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import math

DEFAULT_RETENTION = 0.9
INITIAL_STABILITY = {1: 0.4, 2: 1.0, 3: 2.5, 4: 6.0}
INITIAL_DIFFICULTY = {1: 7.2, 2: 6.0, 3: 5.0, 4: 3.5}


@dataclass
class FsrsResult:
    stability: float
    difficulty: float
    reps: int
    lapses: int
    state: str
    next_review_at: datetime
    interval_days: float


def _clamp(val: float, low: float, high: float) -> float:
    return max(low, min(high, val))


def schedule_card(
    *,
    stability: float,
    difficulty: float,
    reps: int,
    lapses: int,
    state: str,
    last_review_at: datetime | None,
    rating: int,
    now: datetime | None = None,
) -> FsrsResult:
    now = now or datetime.now(timezone.utc)

    if reps == 0 or state == "new":
        new_s = INITIAL_STABILITY[rating]
        new_d = INITIAL_DIFFICULTY[rating]
        new_reps = 1
        new_lapses = 1 if rating == 1 else 0
        new_state = "learning" if rating in (1, 2) else "review"
        interval_days = 0.007 if rating == 1 else (0.5 if rating == 2 else round(new_s, 2))
        return FsrsResult(
            stability=round(new_s, 3),
            difficulty=round(new_d, 3),
            reps=new_reps,
            lapses=new_lapses,
            state=new_state,
            next_review_at=now + timedelta(days=interval_days),
            interval_days=interval_days,
        )

    elapsed_days = 0.0
    if last_review_at:
        if last_review_at.tzinfo is None:
            last_review_at = last_review_at.replace(tzinfo=timezone.utc)
        elapsed_days = max(0.0, (now - last_review_at).total_seconds() / 86400.0)

    retrievability = math.pow(1.0 + elapsed_days / (9.0 * max(stability, 0.1)), -1.0)

    # Update difficulty (mean reversion toward 5.0)
    delta_d = -0.7 * (rating - 3)
    new_d = _clamp(0.9 * (difficulty + delta_d) + 0.1 * 5.0, 1.0, 10.0)

    if rating == 1:
        # Lapse: reset stability sharply
        new_s = max(0.3, stability * 0.35)
        new_lapses = lapses + 1
        new_state = "relearning"
        interval_days = 0.007  # ~10 minutes
    else:
        hard_penalty = 0.8 if rating == 2 else 1.0
        easy_bonus = 1.35 if rating == 4 else 1.0
        growth = (
            1.0
            + math.exp(0.9)
            * (11.0 - new_d)
            * math.pow(max(stability, 0.2), -0.15)
            * (math.exp(0.6 * (1.0 - retrievability)) - 1.0)
            * hard_penalty
            * easy_bonus
        )
        new_s = min(365.0, max(stability + 0.5, stability * growth))
        new_lapses = lapses
        new_state = "review"
        # Interval targeting DEFAULT_RETENTION
        interval_days = max(1.0, round(new_s * 9.0 * (1.0 / DEFAULT_RETENTION - 1.0), 1))

    return FsrsResult(
        stability=round(new_s, 3),
        difficulty=round(new_d, 3),
        reps=reps + 1,
        lapses=new_lapses,
        state=new_state,
        next_review_at=now + timedelta(days=interval_days),
        interval_days=interval_days,
    )
