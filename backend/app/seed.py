import asyncio
from datetime import date
from sqlalchemy import func, select

from app.config import settings
from app.data.jlpt_expanded_data import (
    EXTRA_GRAMMARS,
    EXTRA_KANJIS,
    EXTRA_QUESTIONS,
    EXTRA_VOCABULARIES,
)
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
        # Upsert-safe seeding so existing production DBs automatically receive expanded content
        existing_v_slugs = set((await db.execute(select(Vocabulary.slug))).scalars().all())
        for item in VOCABULARIES + EXTRA_VOCABULARIES:
            if item["slug"] not in existing_v_slugs:
                db.add(Vocabulary(**item))
                existing_v_slugs.add(item["slug"])

        existing_k_chars = set((await db.execute(select(Kanji.character))).scalars().all())
        for item in KANJIS + EXTRA_KANJIS:
            if item["character"] not in existing_k_chars:
                db.add(Kanji(**item))
                existing_k_chars.add(item["character"])

        existing_g_slugs = set((await db.execute(select(Grammar.slug))).scalars().all())
        for item in GRAMMARS + EXTRA_GRAMMARS:
            if item["slug"] not in existing_g_slugs:
                db.add(Grammar(**item))
                existing_g_slugs.add(item["slug"])

        existing_q_prompts = set((await db.execute(select(Question.prompt_text))).scalars().all())
        for item in QUESTIONS + EXTRA_QUESTIONS:
            if item["prompt_text"] not in existing_q_prompts:
                db.add(Question(**item))
                existing_q_prompts.add(item["prompt_text"])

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

        # Ensure Super Admin account exists (configured via ADMIN_EMAIL / ADMIN_PASSWORD in .env)
        admin_email = settings.ADMIN_EMAIL.strip().lower()
        existing_admin = await db.execute(select(User).where(User.email == admin_email))
        if not existing_admin.scalar_one_or_none():
            db.add(
                User(
                    email=admin_email,
                    name=settings.ADMIN_NAME.strip() or "Super Admin",
                    hashed_password=hash_password(settings.ADMIN_PASSWORD),
                    role="admin",
                    target_level="N1",
                    streak_days=1,
                    xp=0,
                    last_active_date=date.today().isoformat(),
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
