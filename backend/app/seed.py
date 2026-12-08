import asyncio
from datetime import date
from sqlalchemy import func, select

from app.data.jlpt_seed_data import GRAMMARS, KANJIS, QUESTIONS, VOCABULARIES
from app.database import AsyncSessionLocal, Base, engine
from app.models import (
    Grammar,
    Kanji,
    Question,
    TryoutAttempt,
    User,
    UserProgressSnapshot,
    Vocabulary,
)
from app.services.auth_service import hash_password


DEMO_USERS = [
    {
        "email": "sensei@lpk.id",
        "name": "Tanaka Sensei (Admin LPK)",
        "role": "lpk_admin",
        "target_level": "N1",
        "streak_days": 30,
        "xp": 2400,
        "mastered": [],
        "tryout": None,
    },
    {
        "email": "budi@lpk.id",
        "name": "Budi Santoso",
        "role": "lpk_student",
        "target_level": "N4",
        "streak_days": 14,
        "xp": 1280,
        "mastered": [f"vocab-{i}" for i in range(1, 19)] + [f"kanji-{i}" for i in range(1, 7)],
        "tryout": ("N4", 32, 30, 28, 42, 132, True),
    },
    {
        "email": "siti@lpk.id",
        "name": "Siti Rahma",
        "role": "lpk_student",
        "target_level": "N3",
        "streak_days": 9,
        "xp": 980,
        "mastered": [f"vocab-{i}" for i in range(1, 15)] + [f"grammar-{i}" for i in range(1, 6)],
        "tryout": ("N3", 28, 26, 24, 36, 114, True),
    },
    {
        "email": "andi@lpk.id",
        "name": "Andi Pratama",
        "role": "lpk_student",
        "target_level": "N4",
        "streak_days": 2,
        "xp": 340,
        "mastered": [f"vocab-{i}" for i in range(1, 7)],
        "tryout": ("N4", 18, 16, 14, 24, 72, False),
    },
    {
        "email": "dewi@lpk.id",
        "name": "Dewi Lestari",
        "role": "lpk_student",
        "target_level": "N5",
        "streak_days": 6,
        "xp": 620,
        "mastered": [f"vocab-{i}" for i in range(1, 12)] + [f"kanji-{i}" for i in range(1, 5)],
        "tryout": ("N5", 30, 28, 24, 38, 120, True),
    },
]


async def seed_database() -> None:
    async with AsyncSessionLocal() as db:
        vocab_count = await db.scalar(select(func.count(Vocabulary.id)))
        if not vocab_count:
            for item in VOCABULARIES:
                db.add(Vocabulary(**item))

        kanji_count = await db.scalar(select(func.count(Kanji.id)))
        if not kanji_count:
            for item in KANJIS:
                db.add(Kanji(**item))

        grammar_count = await db.scalar(select(func.count(Grammar.id)))
        if not grammar_count:
            for item in GRAMMARS:
                db.add(Grammar(**item))

        q_count = await db.scalar(select(func.count(Question.id)))
        if not q_count:
            for item in QUESTIONS:
                db.add(Question(**item))

        user_count = await db.scalar(select(func.count(User.id)))
        if not user_count:
            today = date.today().isoformat()
            for udata in DEMO_USERS:
                u = User(
                    email=udata["email"],
                    name=udata["name"],
                    hashed_password=hash_password("password123"),
                    role=udata["role"],
                    target_level=udata["target_level"],
                    streak_days=udata["streak_days"],
                    xp=udata["xp"],
                    last_active_date=today,
                )
                db.add(u)
                await db.flush()

                if udata["mastered"]:
                    db.add(
                        UserProgressSnapshot(
                            user_id=u.id,
                            mastered_ids_json=udata["mastered"],
                            daily_reviewed=12,
                            daily_goal=20,
                        )
                    )
                if udata["tryout"]:
                    lvl, s_goi, s_bun, s_dok, s_cho, total, passed = udata["tryout"]
                    db.add(
                        TryoutAttempt(
                            user_id=u.id,
                            jlpt_level=lvl,
                            score_goi=s_goi,
                            score_bunpou=s_bun,
                            score_dokkai=s_dok,
                            score_choukai=s_cho,
                            total_scaled_score=total,
                            passed=passed,
                            duration_seconds=740,
                        )
                    )

        await db.commit()


async def main() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await seed_database()
    print("Seeding NihongoMaster JLPT database selesai!")


if __name__ == "__main__":
    asyncio.run(main())
